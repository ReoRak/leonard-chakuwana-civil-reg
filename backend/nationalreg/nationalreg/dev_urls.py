from django.conf import settings
from django.conf.urls.static import static
from django.urls import path, include
from .urls import urlpatterns as main_urlpatterns

urlpatterns = main_urlpatterns

# Serve media files in development
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
