
from django.contrib.auth.models import User
from rest_framework.permissions import IsAdminUser
from .permissions import IsAdmin
# List all users (admin only)
from rest_framework.generics import ListAPIView, RetrieveUpdateDestroyAPIView
from .serializers import UserSerializer

class UserListAPIView(ListAPIView):
    queryset = User.objects.all().select_related('profile')
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]

class UserDetailAPIView(RetrieveUpdateDestroyAPIView):
    queryset = User.objects.all().select_related('profile')
    serializer_class = UserSerializer
    permission_classes = [IsAdmin]

    def patch(self, request, *args, **kwargs):
        # Allow updating user core fields and profile fields (role, phone)
        partial = kwargs.pop('partial', True)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        # Update profile fields if provided
        profile = instance.profile
        if 'role' in request.data:
            profile.role = request.data['role']
        if 'phone' in request.data:
            profile.phone = request.data['phone']
        profile.save()
        return Response(serializer.data)
from rest_framework.permissions import IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
# /api/accounts/me/ endpoint
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .models import Profile

class MeAPIView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        user = request.user
        return Response(UserSerializer(user).data)

    def patch(self, request):
        user = request.user
        serializer = UserSerializer(user, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            serializer.save()
            # Also update profile fields if present
            profile = user.profile
            profile_fields = ['phone', 'role']
            updated = False
            for field in profile_fields:
                if field in request.data:
                    setattr(profile, field, request.data[field])
                    updated = True
            # Handle avatar upload/removal
            remove_avatar = request.data.get('remove_avatar')
            avatar_file = request.FILES.get('avatar')
            if remove_avatar in [True, 'true', 'True', '1', 1]:
                if getattr(profile, 'avatar', None):
                    profile.avatar.delete(save=False)
                    profile.avatar = None
                updated = True
            elif avatar_file:
                profile.avatar.save(avatar_file.name, avatar_file, save=False)
                updated = True
            if updated:
                profile.save()
            return Response(UserSerializer(user, context={'request': request}).data)
        return Response(serializer.errors, status=400)
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .serializers import UserSerializer, RegisterSerializer

from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

class RegisterViewSet(viewsets.GenericViewSet):
    serializer_class = RegisterSerializer
    permission_classes = []  # Allow any user (authenticated or not) to access this viewset
    @action(detail=False, methods=["post"], url_path="register")
    def register(self, request):
        s = self.get_serializer(data=request.data); s.is_valid(raise_exception=True)
        user = s.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)

# Direct register API view for /accounts/register/
from rest_framework.views import APIView
class RegisterAPIView(APIView):
    permission_classes = []
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        # If avatar file provided, save to profile
        avatar_file = request.FILES.get('avatar')
        if avatar_file:
            if avatar_file.content_type not in ['image/jpeg','image/png']:
                return Response({'avatar': 'Unsupported image type. Please upload JPG or PNG.'}, status=400)
            p = user.profile
            p.avatar.save(avatar_file.name, avatar_file, save=True)
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
