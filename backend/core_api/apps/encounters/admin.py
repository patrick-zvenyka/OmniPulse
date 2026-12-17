from django.contrib import admin
from .forms import EncounterForm, VitalSignForm, DiagnosisICD11Form, ReferralForm
from .models import Encounter, VitalSign, DiagnosisICD11, Referral


@admin.register(Encounter)
class EncounterAdmin(admin.ModelAdmin):
    form = EncounterForm
    list_display = ('encounter_number', 'encounter_type', 'patient', 'practitioner', 'department', 'status', 'checked_in_at')
    search_fields = ('encounter_number', 'patient__mrn', 'patient__first_name', 'patient__last_name', 'department__name')
    list_filter = ('encounter_type', 'status', 'department')


@admin.register(VitalSign)
class VitalSignAdmin(admin.ModelAdmin):
    form = VitalSignForm
    list_display = ('encounter', 'temperature_celsius', 'systolic_bp', 'diastolic_bp', 'heart_rate_bpm', 'oxygen_saturation_pct', 'recorded_at')
    search_fields = ('encounter__encounter_number', 'encounter__patient__mrn')


@admin.register(DiagnosisICD11)
class DiagnosisICD11Admin(admin.ModelAdmin):
    form = DiagnosisICD11Form
    list_display = ('encounter', 'icd11_code', 'diagnosis_type', 'recorded_at')
    search_fields = ('icd11_code', 'description', 'encounter__encounter_number')
    list_filter = ('diagnosis_type',)


@admin.register(Referral)
class ReferralAdmin(admin.ModelAdmin):
    form = ReferralForm
    list_display = ('referral_number', 'encounter', 'target_department', 'external_facility_name', 'target_specialty', 'priority', 'status', 'created_at')
    search_fields = ('referral_number', 'target_specialty', 'target_department__name', 'external_facility_name')
    list_filter = ('priority', 'status')
