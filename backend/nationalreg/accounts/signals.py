from django.db.models.signals import post_save
from django.contrib.auth.models import User
from django.dispatch import receiver
from .models import Profile

@receiver(post_save, sender=User)
def ensure_superuser_is_admin(sender, instance, created, **kwargs):
    if instance.is_superuser:
        profile, _ = Profile.objects.get_or_create(user=instance)
        if profile.role != Profile.Role.ADMIN:
            profile.role = Profile.Role.ADMIN
            profile.save()
