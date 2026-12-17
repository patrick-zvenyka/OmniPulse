from django.contrib import admin
from .forms import PractitionerForm, ProfessionalCouncilCredentialForm, ClinicalRoleAssignmentForm
from .models import Practitioner, ProfessionalCouncilCredential, ClinicalRoleAssignment


@admin.register(Practitioner)
class PractitionerAdmin(admin.ModelAdmin):
    form = PractitionerForm
    list_display = ('employee_id', 'license_number', 'first_name', 'last_name', 'primary_specialty', 'status', 'created_at')
    search_fields = ('employee_id', 'license_number', 'first_name', 'last_name', 'email', 'primary_specialty')
    list_filter = ('status', 'primary_specialty')


@admin.register(ProfessionalCouncilCredential)
class ProfessionalCouncilCredentialAdmin(admin.ModelAdmin):
    form = ProfessionalCouncilCredentialForm
    list_display = ('practitioner', 'council_name', 'registration_number', 'cadre', 'expiry_date', 'status')
    search_fields = ('registration_number', 'council_name', 'practitioner__last_name')
    list_filter = ('cadre', 'status')


@admin.register(ClinicalRoleAssignment)
class ClinicalRoleAssignmentAdmin(admin.ModelAdmin):
    form = ClinicalRoleAssignmentForm
    list_display = ('practitioner', 'department', 'role_title', 'start_date', 'is_active')
    search_fields = ('practitioner__last_name', 'department__name', 'role_title')
    list_filter = ('is_active', 'department')
