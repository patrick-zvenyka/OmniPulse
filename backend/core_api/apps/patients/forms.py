from django import forms
from django.utils import timezone
from .models import Patient, BirthRecord, PatientDemographics


class PatientForm(forms.ModelForm):
    class Meta:
        model = Patient
        fields = [
            'mrn',
            'national_id',
            'first_name',
            'last_name',
            'middle_name',
            'gender',
            'date_of_birth',
            'blood_type',
            'address',
            'phone_number',
            'email',
            'status',
        ]

    def clean_mrn(self):
        return self.cleaned_data['mrn'].strip().upper()

    def clean_date_of_birth(self):
        dob = self.cleaned_data['date_of_birth']
        if dob > timezone.localdate():
            raise forms.ValidationError("Date of birth cannot be in the future.")
        return dob

    def clean(self):
        cleaned_data = super().clean()
        if cleaned_data.get('status') == 'ACTIVE':
            if not cleaned_data.get('phone_number') and not cleaned_data.get('email'):
                raise forms.ValidationError("Active patients require a phone number or email.")
        return cleaned_data


class PatientDemographicsForm(forms.ModelForm):
    class Meta:
        model = PatientDemographics
        fields = [
            'patient',
            'primary_language',
            'marital_status',
            'occupation',
            'insurance_provider',
            'insurance_policy_number',
            'emergency_contact_name',
            'emergency_contact_relationship',
            'emergency_contact_phone',
        ]

    def clean(self):
        cleaned_data = super().clean()
        if cleaned_data.get('emergency_contact_name') and not cleaned_data.get('emergency_contact_phone'):
            raise forms.ValidationError("Emergency contact phone is required when emergency contact name is provided.")
        return cleaned_data


class BirthRecordForm(forms.ModelForm):
    class Meta:
        model = BirthRecord
        fields = [
            'record_number',
            'child_first_name',
            'child_last_name',
            'gender',
            'date_of_birth',
            'mother',
            'father',
            'delivery_ward',
            'attending_clinician',
            'status',
        ]

    def clean_date_of_birth(self):
        dob = self.cleaned_data['date_of_birth']
        if dob > timezone.now():
            raise forms.ValidationError("Birth date/time cannot be in the future.")
        return dob

    def clean(self):
        cleaned_data = super().clean()
        mother = cleaned_data.get('mother')
        father = cleaned_data.get('father')
        if mother and father and mother == father:
            raise forms.ValidationError("Mother and father must be distinct patients.")
        return cleaned_data

