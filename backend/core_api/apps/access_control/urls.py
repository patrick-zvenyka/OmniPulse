from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    HospitalUserViewSet,
    RoleViewSet,
    UserRoleMappingViewSet,
    BreakGlassOverrideViewSet,
    PatientConsentViewSet,
    AuditLogViewSet,
)

app_name = 'access_control'

router = DefaultRouter()
router.register(r'staff', HospitalUserViewSet, basename='staff-user')
router.register(r'roles', RoleViewSet, basename='role')
router.register(r'user-roles', UserRoleMappingViewSet, basename='user-role')
router.register(r'break-glass', BreakGlassOverrideViewSet, basename='break-glass')
router.register(r'consents', PatientConsentViewSet, basename='patient-consent')
router.register(r'audit-logs', AuditLogViewSet, basename='audit-log')

urlpatterns = [
    path('', include(router.urls)),
]

