from django import forms
from .models import Department, WardBed


class DepartmentForm(forms.ModelForm):
    class Meta:
        model = Department
        fields = [
            'code',
            'name',
            'department_type',
            'building_wing',
            'floor',
            'bed_capacity',
            'available_beds',
            'extension_number',
            'contact_email',
            'is_active',
        ]

    def clean(self):
        cleaned_data = super().clean()
        capacity = cleaned_data.get('bed_capacity', 0)
        available = cleaned_data.get('available_beds', 0)
        if available > capacity:
            raise forms.ValidationError("Available beds cannot exceed bed capacity.")
        return cleaned_data


class WardBedForm(forms.ModelForm):
    class Meta:
        model = WardBed
        fields = ['department', 'bed_number', 'room_number', 'status', 'current_patient']

    def clean(self):
        cleaned_data = super().clean()
        status_val = cleaned_data.get('status')
        patient = cleaned_data.get('current_patient')
        if status_val == 'OCCUPIED' and not patient:
            raise forms.ValidationError("A patient must be assigned when bed status is OCCUPIED.")
        if status_val == 'AVAILABLE' and patient:
            raise forms.ValidationError("Cannot mark a bed AVAILABLE while a patient is assigned.")
        return cleaned_data

