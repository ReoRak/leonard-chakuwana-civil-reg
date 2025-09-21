from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator
from common.utils import generate_numeric_code, generate_qr_code

class Office(models.Model):
    name = models.CharField(max_length=200)
    address = models.TextField()
    cell = models.CharField(max_length=32, blank=True, null=True)
    active = models.BooleanField(default=True)
    def __str__(self): return self.name

class TimeSlot(models.Model):
    office = models.ForeignKey(Office, on_delete=models.CASCADE)
    date = models.DateField()
    start = models.TimeField()
    end = models.TimeField()
    capacity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    remaining = models.PositiveIntegerField()
    class Meta:
        unique_together = ("office","date","start","end")

class Booking(models.Model):
    class Status(models.TextChoices):
        PENDING="PENDING"; CONFIRMED="CONFIRMED"; CANCELLED="CANCELLED"; COMPLETED="COMPLETED"
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    office = models.ForeignKey(Office, on_delete=models.PROTECT)
    timeslot = models.ForeignKey(TimeSlot, on_delete=models.PROTECT)
    booking_code = models.CharField(max_length=10, unique=True, db_index=True)
    qr_code = models.ImageField(upload_to='qr_codes/', null=True, blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.booking_code:
            # ensure uniqueness (rare collisions)
            code = generate_numeric_code(10)
            while Booking.objects.filter(booking_code=code).exists():
                code = generate_numeric_code(10)
            self.booking_code = code
        super().save(*args, **kwargs)
        # Generate QR code after saving (so booking_code is set)
        if self.booking_code:
            # Save QR code image to media/qr_codes/<booking_code>.png
            import os
            from django.conf import settings
            qr_dir = os.path.join(getattr(settings, 'MEDIA_ROOT', 'media'), 'qr_codes')
            os.makedirs(qr_dir, exist_ok=True)
            qr_path = os.path.join(qr_dir, f'{self.booking_code}.png')
            generate_qr_code(self.booking_code, qr_path)

class DocumentRequest(models.Model):
    class Type(models.TextChoices):
        PASSPORT="PASSPORT"; NATIONAL_ID="NATIONAL_ID"; DEATH_CERT="DEATH_CERT"; OTHER="OTHER"
    class Status(models.TextChoices):
        SUBMITTED="SUBMITTED"; IN_PROCESS="IN_PROCESS"; READY_FOR_COLLECTION="READY_FOR_COLLECTION"; COLLECTED="COLLECTED"

    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="documents")
    type = models.CharField(max_length=20, choices=Type.choices)
    meta = models.JSONField(default=dict, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=24, choices=Status.choices, default=Status.SUBMITTED)
    collection_code = models.CharField(max_length=10, unique=True, null=True, blank=True)

class Notification(models.Model):
    CHANNELS = [("EMAIL","Email"),("SMS","SMS")]
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    channel = models.CharField(max_length=10, choices=CHANNELS)
    template = models.CharField(max_length=100)
    payload = models.JSONField(default=dict)
    status = models.CharField(max_length=20, default="QUEUED")
    error = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)


# Payment model for booking payments
class Payment(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING"
        SUCCESS = "SUCCESS"
        FAILED = "FAILED"

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="payments")
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    reference = models.CharField(max_length=64, unique=True)
    provider = models.CharField(max_length=32, blank=True, null=True)
    meta = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.reference} - {self.status}"


class AuditLog(models.Model):
    actor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=50)
    model = models.CharField(max_length=100)
    object_id = models.CharField(max_length=50)
    changes = models.JSONField(default=dict)
    ip = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(null=True, blank=True)
    ts = models.DateTimeField(auto_now_add=True)
