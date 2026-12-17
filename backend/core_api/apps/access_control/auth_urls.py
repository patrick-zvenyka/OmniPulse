from django.urls import path
from .auth_views import LogoutView, MeView, RoleDashboardView, RoleLoginView

app_name = 'hospital_auth'

urlpatterns = [
    path('me/', MeView.as_view(), name='me'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('<slug:role_slug>/login/', RoleLoginView.as_view(), name='role-login'),
    path('<slug:role_slug>/dashboard/', RoleDashboardView.as_view(), name='role-dashboard'),
]

