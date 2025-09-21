from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Profile

class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    avatar_url = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = ["id","username","email","first_name","last_name","role","phone","avatar_url"]
        extra_kwargs = {"username": {"required": False}}

    def get_role(self, obj):
        p = getattr(obj, 'profile', None)
        return getattr(p, 'role', None)

    def get_phone(self, obj):
        p = getattr(obj, 'profile', None)
        return getattr(p, 'phone', None)

    def get_avatar_url(self, obj):
        p = getattr(obj, 'profile', None)
        if p and getattr(p, 'avatar', None):
            request = self.context.get('request') if hasattr(self, 'context') else None
            url = p.avatar.url
            return request.build_absolute_uri(url) if request else url
        # fallback to generated avatar service
        initial = (obj.username or 'U')[:1].upper()
        return f"https://ui-avatars.com/api/?name={initial}&background=6366f1&color=fff&size=128"

class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField()
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    phone = serializers.CharField()
    # role field removed from public registration

    def validate(self, data):
        if User.objects.filter(username=data["username"]).exists():
            raise serializers.ValidationError({"username": "Username already exists."})
        if User.objects.filter(email=data["email"]).exists():
            raise serializers.ValidationError({"email": "Email already exists."})
        if Profile.objects.filter(phone=data["phone"]).exists():
            raise serializers.ValidationError({"phone": "Phone already exists."})
        return data

    def create(self, validated):
        user = User.objects.create_user(
            username=validated["username"],
            email=validated["email"],
            password=validated["password"],
            first_name=validated["first_name"],
            last_name=validated["last_name"],
        )
        # Always assign USER role on registration
        Profile.objects.create(
            user=user,
            phone=validated["phone"],
            role="USER"
        )
        return user
