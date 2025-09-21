from rest_framework.permissions import BasePermission

class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        p = getattr(request.user, "profile", None)
        return bool(request.user and request.user.is_authenticated and p and p.role == "ADMIN")
