from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DeathRegistrationViewSet

app_name = 'mortality'

router = DefaultRouter()
router.register(r'', DeathRegistrationViewSet, basename='death-registration')

urlpatterns = [
    path('', include(router.urls)),
]

