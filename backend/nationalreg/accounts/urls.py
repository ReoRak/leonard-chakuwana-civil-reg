from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .custom_token_view import CustomTokenObtainPairView
from .views import RegisterViewSet, RegisterAPIView, MeAPIView, UserListAPIView, UserDetailAPIView

register = RegisterViewSet.as_view({"post":"register"})
urlpatterns = [
  path("auth/register/", register),
  path("register/", RegisterAPIView.as_view()),
  path("auth/token/", CustomTokenObtainPairView.as_view()),
  path("auth/token/refresh/", TokenRefreshView.as_view()),
  path("me/", MeAPIView.as_view()),
  path("users/", UserListAPIView.as_view()),
  path("users/<int:pk>/", UserDetailAPIView.as_view()),
]
