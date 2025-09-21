from registry.models import AuditLog
def audit(actor, action, instance, changes=None, request=None):
    ip = getattr(request, "META", {}).get("REMOTE_ADDR") if request else None
    ua = request.META.get("HTTP_USER_AGENT") if request else None
    AuditLog.objects.create(
        actor=actor, action=action, model=instance._meta.label,
        object_id=str(instance.pk), changes=changes or {}, ip=ip, user_agent=ua
    )
