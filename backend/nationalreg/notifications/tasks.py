from celery import shared_task
from .email_provider import send_email_smtp
from .sms_provider import get_sms_sender

@shared_task
def send_email(to, subject, template, context):
    # simple: render plaintext with context
    body = f"{subject}\n\n{context}"
    send_email_smtp(to, subject, body)

@shared_task
def send_sms(to, body):
    sender = get_sms_sender()
    sender(to, body)
