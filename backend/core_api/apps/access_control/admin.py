from django.contrib import admin
from .forms import RoleForm, UserRoleMappingForm, BreakGlassOverrideForm, PatientConsentForm
from .models import Role, UserRoleMapping, BreakGlassOverride, PatientConsent, AuditLog


@admin.register(Role)
class RoleAdmin(admin.ModelAdmin):
    form = RoleForm
    list_display = ('name', 'description', 'created_at')
    search_fields = ('name',)


@admin.register(UserRoleMapping)
class UserRoleMappingAdmin(admin.ModelAdmin):
    form = UserRoleMappingForm
    list_display = ('user_identifier', 'role', 'granted_by', 'granted_at', 'expires_at', 'is_active')
    search_fields = ('user_identifier', 'role__name', 'granted_by')
    list_filter = ('is_active',)


@admin.register(BreakGlassOverride)
class BreakGlassOverrideAdmin(admin.ModelAdmin):
    form = BreakGlassOverrideForm
    list_display = ('override_code', 'practitioner', 'patient', 'emergency_reason', 'initiated_at', 'is_active', 'reviewed_by_auditor')
    search_fields = ('override_code', 'practitioner__last_name', 'patient__mrn', 'emergency_reason')
    list_filter = ('is_active', 'reviewed_by_auditor')


@admin.register(PatientConsent)
class PatientConsentAdmin(admin.ModelAdmin):
    form = PatientConsentForm
    list_display = ('patient', 'consent_type', 'is_granted', 'updated_at')
    search_fields = ('patient__mrn',)
    list_filter = ('consent_type', 'is_granted')


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('timestamp', 'actor_id', 'actor_role', 'action', 'resource_type', 'resource_id', 'patient', 'ip_address')
    search_fields = ('actor_id', 'resource_type', 'resource_id', 'patient__mrn')
    list_filter = ('action', 'resource_type', 'timestamp')
