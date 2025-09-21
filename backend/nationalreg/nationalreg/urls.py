from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from registry.views import OfficeViewSet, TimeSlotViewSet, BookingViewSet, PaymentViewSet, DocumentRequestViewSet
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from django.conf import settings
from django.conf.urls.static import static


router = DefaultRouter()
router.register("offices", OfficeViewSet, basename="office")
router.register("timeslots", TimeSlotViewSet, basename="timeslot")
router.register("bookings", BookingViewSet, basename="booking")
router.register("payments", PaymentViewSet, basename="payment")
router.register("documents", DocumentRequestViewSet, basename="document")

urlpatterns = [
  path("admin/", admin.site.urls),
  path("api/accounts/", include("accounts.urls")),
  path("api/", include(router.urls)),
  path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
  path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema")),
]

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
