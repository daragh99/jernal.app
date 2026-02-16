from django.urls import include, path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import CurrentUserView, EmailTokenObtainPairView, UserRegistrationView

urlpatterns = [
    path('token/', EmailTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('register/', UserRegistrationView.as_view(), name='register'),
    path('me/', CurrentUserView.as_view(), name='current_user'),
    path('social/', include('dj_rest_auth.urls')),
]
