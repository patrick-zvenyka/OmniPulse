from django import forms
from django.utils import timezone
from .models import Practitioner, ProfessionalCouncilCredential, ClinicalRoleAssignment


class PractitionerForm(forms.ModelForm):
    class Meta:
        model = Practitioner
        fields = [
            'employee_id',
            'license_number',
            'first_name',
            'last_name',
            'email',
            'phone_number',
            'primary_specialty',
            'status',
        ]

    def clean_employee_id(self):
        return self.cleaned_data['employee_id'].strip().upper()

    def clean_license_number(self):
        return self.cleaned_data['license_number'].strip().upper()


class ProfessionalCouncilCredentialForm(forms.ModelForm):
    class Meta:
        model = ProfessionalCouncilCredential
        fields = [
            'practitioner',
            'council_name',
            'registration_number',
            'cadre',
            'date_issued',
            'expiry_date',
            'status',
        ]

    def clean(self):
        cleaned_data = super().clean()
        date_issued = cleaned_data.get('date_issued')
        expiry_date = cleaned_data.get('expiry_date')
        if date_issued and expiry_date and expiry_date <= date_issued:
            raise forms.ValidationError("Expiry date must be after date issued.")
        return cleaned_data


class ClinicalRoleAssignmentForm(forms.ModelForm):
    class Meta:
        model = ClinicalRoleAssignment
        fields = ['practitioner', 'department', 'role_title', 'start_date', 'end_date', 'is_active']

    def clean(self):
        cleaned_data = super().clean()
        start_date = cleaned_data.get('start_date')
        end_date = cleaned_data.get('end_date')
        if start_date and end_date and end_date < start_date:
            raise forms.ValidationError("End date cannot be earlier than start date.")
        if end_date and end_date < timezone.localdate() and cleaned_data.get('is_active'):
            raise forms.ValidationError("Assignment with a past end date cannot remain active.")
        return cleaned_data

