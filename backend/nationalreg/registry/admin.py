from django.contrib import admin
from .models import Office,Booking,AuditLog,TimeSlot,Notification,DocumentRequest

# Register your models here.
admin.site.register(Office)
admin.site.register(Booking)
admin.site.register(AuditLog)
admin.site.register(TimeSlot)
admin.site.register(Notification)
admin.site.register(DocumentRequest)