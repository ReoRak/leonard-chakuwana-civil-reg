from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from django.shortcuts import get_object_or_404
from accounts.permissions import IsAdmin
from .models import Office, TimeSlot, Booking, DocumentRequest, Payment
from .serializers import OfficeSerializer, TimeSlotSerializer, BookingSerializer, DocumentRequestSerializer, PaymentSerializer
from rest_framework.permissions import IsAuthenticated, SAFE_METHODS


# Payment ViewSet
class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        u = self.request.user
        if hasattr(u, "profile") and getattr(u.profile, "role", None) == "ADMIN":
            return Payment.objects.select_related("user", "booking").all()
        return Payment.objects.filter(user=u).select_related("booking")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
from .tasks import send_booking_notifications, send_ready_notifications

from rest_framework.permissions import IsAuthenticated, SAFE_METHODS

class DocumentRequestViewSet(viewsets.ModelViewSet):
    queryset = DocumentRequest.objects.all()
    serializer_class = DocumentRequestSerializer
    
    def perform_update(self, serializer):
        # Only admins can set price; other fields handled by serializer
        instance = serializer.instance
        data = self.request.data
        if hasattr(self.request.user, 'profile') and getattr(self.request.user.profile, 'role', None) == 'ADMIN':
            price = data.get('price', None)
            if price is not None:
                try:
                    instance.price = price
                except Exception:
                    pass
        instance = serializer.save()
        return instance
    def get_queryset(self):
        u = self.request.user
        if hasattr(u, "profile") and u.profile.role == "ADMIN":
            return DocumentRequest.objects.select_related("booking").all()
        return DocumentRequest.objects.filter(booking__user=u).select_related("booking")
    
    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated()]
        return [IsAdmin()]

class OfficeViewSet(viewsets.ModelViewSet):
    queryset = Office.objects.all()
    serializer_class = OfficeSerializer
    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated()]
        return [IsAdmin()]

class TimeSlotViewSet(viewsets.ModelViewSet):
    queryset = TimeSlot.objects.all()
    serializer_class = TimeSlotSerializer
    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [IsAuthenticated()]
        return [IsAdmin()]

class BookingViewSet(viewsets.ModelViewSet):
    def update(self, request, *args, **kwargs):
        # Only admin can update status
        user = request.user
        if not (hasattr(user, 'profile') and user.profile.role == 'ADMIN'):
            return Response({'detail': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(serializer.data)
    serializer_class = BookingSerializer

    def get_queryset(self):
        u = self.request.user
        if hasattr(u,"profile") and u.profile.role == "ADMIN":
            return Booking.objects.select_related("office","timeslot","user").all()
        return Booking.objects.filter(user=u).select_related("office","timeslot")

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data); s.is_valid(raise_exception=True)
        # decrement slot capacity safely
        ts = s.validated_data["timeslot"]
        if ts.remaining <= 0:
            return Response({"detail":"Timeslot full"}, status=400)
        ts.remaining -= 1; ts.save()
        s.validated_data["user"] = request.user
        booking = s.save()
        # For development: call notification synchronously to avoid Celery/broker errors
        try:
            send_booking_notifications(booking.id)
        except Exception as e:
            print(f"[WARN] Notification error: {e}")
        # send_booking_notifications.delay(booking.id)  # Use this in production with broker running
        return Response(self.get_serializer(booking).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"], permission_classes=[IsAdmin])
    def mark_ready(self, request, pk=None):
        # any associated documents move to READY and get collection codes
        booking = get_object_or_404(Booking, pk=pk)
        updated = []
        for doc in booking.documents.all():
            if doc.status != DocumentRequest.Status.READY_FOR_COLLECTION:
                doc.status = DocumentRequest.Status.READY_FOR_COLLECTION
                # code generation
                from common.utils import generate_numeric_code
                code = generate_numeric_code(10)
                while DocumentRequest.objects.filter(collection_code=code).exists():
                    code = generate_numeric_code(10)
                doc.collection_code = code
                doc.save()
                updated.append(doc.id)
        if updated: send_ready_notifications.delay(booking.id)
        return Response({"updated_documents": updated})
