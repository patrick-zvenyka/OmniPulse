from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PharmacyViewSet, PharmacyInventoryViewSet, MedicationDispensationViewSet

app_name = 'pharmacies'

router = DefaultRouter()
router.register(r'inventory', PharmacyInventoryViewSet, basename='pharmacy-inventory')
router.register(r'dispensations', MedicationDispensationViewSet, basename='medication-dispensation')
router.register(r'', PharmacyViewSet, basename='pharmacy')

urlpatterns = [
    path('', include(router.urls)),
]

