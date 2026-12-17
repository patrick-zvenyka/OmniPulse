from django import forms
from django.utils import timezone
from .models import Role, UserRoleMapping, BreakGlassOverride, PatientConsent


class RoleForm(forms.ModelForm):
    class Meta:
        model = Role
        fields = ['name', 'description', 'capabilities']

    def clean_capabilities(self):
        caps = self.cleaned_data['capabilities']
        if not isinstance(caps, dict):
            raise forms.ValidationError("Capabilities must be a JSON object.")
        return caps


class UserRoleMappingForm(forms.ModelForm):
    class Meta:
        model = UserRoleMapping
        fields = ['user_identifier', 'role', 'granted_by', 'expires_at', 'is_active']

    def clean_expires_at(self):
        expires_at = self.cleaned_data.get('expires_at')
        if expires_at and expires_at <= timezone.now() and self.cleaned_data.get('is_active', True):
            raise forms.ValidationError("Expiration timestamp must be in the future for active mappings.")
        return expires_at


class BreakGlassOverrideForm(forms.ModelForm):
    class Meta:
        model = BreakGlassOverride
        fields = [
            'override_code',
            'practitioner',
            'patient',
            'encounter',
            'justification',
            'emergency_reason',
            'revoked_at',
            'is_active',
            'reviewed_by_auditor',
        ]

    def clean_justification(self):
        text = self.cleaned_data['justification'].strip()
        if len(text) < 5:
            raise forms.ValidationError("Clinical justification must be at least 5 characters.")
        return text


class PatientConsentForm(forms.ModelForm):
    class Meta:
        model = PatientConsent
        fields = ['patient', 'consent_type', 'is_granted', 'notes']

