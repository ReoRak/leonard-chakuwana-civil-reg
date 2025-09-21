from rest_framework.routers import DefaultRouter
from .views import BookingViewSet, PaymentViewSet, DocumentRequestViewSet, OfficeViewSet, TimeSlotViewSet

router = DefaultRouter()
router.register(r'bookings', BookingViewSet, basename='booking')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'documents', DocumentRequestViewSet, basename='document')
router.register(r'offices', OfficeViewSet, basename='office')
router.register(r'timeslots', TimeSlotViewSet, basename='timeslot')

urlpatterns = router.urls
