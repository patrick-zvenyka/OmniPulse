from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PractitionerViewSet, ClinicalRoleAssignmentViewSet

app_name = 'practitioners'

router = DefaultRouter()
router.register(r'assignments', ClinicalRoleAssignmentViewSet, basename='role-assignment')
router.register(r'', PractitionerViewSet, basename='practitioner')

urlpatterns = [
    path('', include(router.urls)),
]

