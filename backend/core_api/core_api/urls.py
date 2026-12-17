"""
URL configuration for core_api project (OmniPulse Local Hospital System).
"""
from django.conf import settings
from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include

admin.site.site_header = f"{settings.HOSPITAL_NAME} — OmniPulse Admin"
admin.site.site_title = f"{settings.HOSPITAL_NAME} EHR"
admin.site.index_title = "Hospital Administration & Clinical Registries"


def health_check(request):
    return JsonResponse({
        "system": "OmniPulse",
        "hospital_name": settings.HOSPITAL_NAME,
        "hospital_code": settings.HOSPITAL_CODE,
        "deployment_mode": settings.DEPLOYMENT_MODE,
        "status": "ok",
    })


urlpatterns = [
    path('', health_check, name='root-health'),
    path('api/health/', health_check, name='api-health'),
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.access_control.auth_urls')),
    path('api/patients/', include('apps.patients.urls')),
    path('api/departments/', include('apps.departments.urls')),
    path('api/practitioners/', include('apps.practitioners.urls')),
    path('api/encounters/', include('apps.encounters.urls')),
    path('api/pharmacies/', include('apps.pharmacies.urls')),
    path('api/mortality/', include('apps.mortality.urls')),
    path('api/access-control/', include('apps.access_control.urls')),
]
