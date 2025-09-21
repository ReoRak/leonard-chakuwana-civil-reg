# Temporarily commented out Celery tasks to fix server startup
# from celery import shared_task
# from django.contrib.auth.models import User
# from .models import Booking
# from notifications.tasks import send_email, send_sms

# @shared_task
def send_booking_notifications(booking_id: int):
    # Temporarily disabled - Celery not installed
    pass
    # b = Booking.objects.select_related("user").get(id=booking_id)
    # user = b.user
    # # email
    # send_email.delay(
    #     to=user.email,
    #     subject="Booking confirmed",
    #     template="booking_confirmed",
    #     context={"name": user.first_name or user.username, "booking_code": b.booking_code}
    # )
    # # sms
    # phone = user.profile.phone
    # send_sms.delay(
    #     to=phone,
    #     body=f"Your booking is confirmed. Code: {b.booking_code}"
    # )

# @shared_task
def send_ready_notifications(booking_id: int):
    # Temporarily disabled - Celery not installed
    pass
    # b = Booking.objects.select_related("user").get(id=booking_id)
    # user = b.user
    # # find first doc's collection_code for SMS brevity
    # first_code = next((d.collection_code for d in b.documents.all() if d.collection_code), None)
    # send_email.delay(
    #     to=user.email, subject="Documents ready for collection",
    #     template="docs_ready", context={"booking_code": b.booking_code, "documents":[{"type":d.type,"code":d.collection_code} for d in b.documents.all()]}
    # )
    # send_sms.delay(to=user.profile.phone, body=f"Your documents are ready. Collection code: {first_code}")