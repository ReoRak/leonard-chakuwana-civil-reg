from django.core.mail import send_mail
def send_email_smtp(to, subject, body):
    send_mail(subject, body, None, [to], fail_silently=False)
