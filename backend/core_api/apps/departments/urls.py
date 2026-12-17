from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DepartmentViewSet, WardBedViewSet

app_name = 'departments'

router = DefaultRouter()
router.register(r'beds', WardBedViewSet, basename='ward-bed')
router.register(r'', DepartmentViewSet, basename='department')

urlpatterns = [
    path('', include(router.urls)),
]

