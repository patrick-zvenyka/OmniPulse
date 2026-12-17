from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PatientViewSet, BirthRecordViewSet

app_name = 'patients'

router = DefaultRouter()
router.register(r'births', BirthRecordViewSet, basename='birth-record')
router.register(r'', PatientViewSet, basename='patient')

urlpatterns = [
    path('', include(router.urls)),
]

