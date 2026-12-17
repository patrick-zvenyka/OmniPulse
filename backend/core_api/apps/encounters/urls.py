from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EncounterViewSet, ReferralViewSet

app_name = 'encounters'

router = DefaultRouter()
router.register(r'referrals', ReferralViewSet, basename='referral')
router.register(r'', EncounterViewSet, basename='encounter')

urlpatterns = [
    path('', include(router.urls)),
]

