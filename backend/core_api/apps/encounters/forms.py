from django import forms
from .models import Encounter, VitalSign, DiagnosisICD11, Referral


class EncounterForm(forms.ModelForm):
    class Meta:
        model = Encounter
        fields = [
            'encounter_number',
            'encounter_type',
            'patient',
            'practitioner',
            'department',
            'status',
            'chief_complaint',
            'checked_in_at',
            'discharged_at',
        ]

    def clean(self):
        cleaned_data = super().clean()
        checked_in = cleaned_data.get('checked_in_at')
        discharged = cleaned_data.get('discharged_at')
        if checked_in and discharged and discharged < checked_in:
            raise forms.ValidationError("Discharged time cannot be earlier than check-in time.")
        if cleaned_data.get('status') == 'COMPLETED' and not discharged:
            raise forms.ValidationError("Discharged time is required when completing an encounter.")
        return cleaned_data


class VitalSignForm(forms.ModelForm):
    class Meta:
        model = VitalSign
        fields = [
            'encounter',
            'temperature_celsius',
            'systolic_bp',
            'diastolic_bp',
            'heart_rate_bpm',
            'respiratory_rate_bpm',
            'oxygen_saturation_pct',
            'height_cm',
            'weight_kg',
        ]

    def clean(self):
        cleaned_data = super().clean()
        spo2 = cleaned_data.get('oxygen_saturation_pct')
        if spo2 is not None and (spo2 < 0 or spo2 > 100):
            raise forms.ValidationError("Oxygen saturation must be between 0 and 100%.")
        systolic = cleaned_data.get('systolic_bp')
        diastolic = cleaned_data.get('diastolic_bp')
        if systolic is not None and diastolic is not None and systolic <= diastolic:
            raise forms.ValidationError("Systolic BP must be greater than Diastolic BP.")
        return cleaned_data


class DiagnosisICD11Form(forms.ModelForm):
    class Meta:
        model = DiagnosisICD11
        fields = ['encounter', 'icd11_code', 'description', 'diagnosis_type']

    def clean_icd11_code(self):
        return self.cleaned_data['icd11_code'].strip().upper()


class ReferralForm(forms.ModelForm):
    class Meta:
        model = Referral
        fields = [
            'referral_number',
            'encounter',
            'referring_practitioner',
            'target_department',
            'external_facility_name',
            'target_specialty',
            'reason',
            'priority',
            'status',
        ]

    def clean(self):
        cleaned_data = super().clean()
        if not cleaned_data.get('target_department') and not cleaned_data.get('external_facility_name'):
            raise forms.ValidationError("Specify either a target department or an external facility name.")
        return cleaned_data

