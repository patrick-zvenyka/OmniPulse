from django.contrib import admin
from .forms import PatientForm, PatientDemographicsForm, BirthRecordForm
from .models import Patient, BirthRecord, PatientDemographics, BiometricData


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    form = PatientForm
    list_display = ('mrn', 'first_name', 'last_name', 'gender', 'date_of_birth', 'blood_type', 'status', 'created_at')
    search_fields = ('mrn', 'national_id', 'first_name', 'last_name', 'phone_number', 'email')
    list_filter = ('gender', 'status', 'blood_type')


@admin.register(BirthRecord)
class BirthRecordAdmin(admin.ModelAdmin):
    form = BirthRecordForm
    list_display = ('record_number', 'child_first_name', 'child_last_name', 'delivery_ward', 'status', 'created_at')
    search_fields = ('record_number', 'child_first_name', 'child_last_name', 'delivery_ward')
    list_filter = ('status', 'gender')


@admin.register(PatientDemographics)
class PatientDemographicsAdmin(admin.ModelAdmin):
    form = PatientDemographicsForm
    list_display = ('patient', 'marital_status', 'insurance_provider', 'emergency_contact_name')
    search_fields = ('patient__mrn', 'patient__first_name', 'patient__last_name', 'insurance_provider')


@admin.register(BiometricData)
class BiometricDataAdmin(admin.ModelAdmin):
    list_display = ('patient', 'biometric_type', 'quality_score', 'captured_at')
    list_filter = ('biometric_type',)
