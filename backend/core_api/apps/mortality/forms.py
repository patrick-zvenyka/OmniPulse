from django import forms
from django.utils import timezone
from .models import DeathRegistration, CauseOfDeathSequence, ContributingCondition


class DeathRegistrationForm(forms.ModelForm):
    class Meta:
        model = DeathRegistration
        fields = [
            'registration_number',
            'patient',
            'date_of_death',
            'place_of_death_type',
            'department',
            'certifying_practitioner',
            'status',
        ]

    def clean(self):
        cleaned_data = super().clean()
        dod = cleaned_data.get('date_of_death')
        if dod and dod > timezone.now():
            raise forms.ValidationError("Date of death cannot be in the future.")
        if cleaned_data.get('status') in ('CERTIFIED', 'REGISTERED') and not cleaned_data.get('certifying_practitioner'):
            raise forms.ValidationError("Certifying practitioner is required for certified or registered deaths.")
        return cleaned_data


class CauseOfDeathSequenceForm(forms.ModelForm):
    class Meta:
        model = CauseOfDeathSequence
        fields = ['death_registration', 'line_type', 'condition_description', 'icd11_code', 'interval_onset_to_death']

    def clean_icd11_code(self):
        return self.cleaned_data['icd11_code'].strip().upper()


class ContributingConditionForm(forms.ModelForm):
    class Meta:
        model = ContributingCondition
        fields = ['death_registration', 'condition_description', 'icd11_code', 'interval_onset_to_death']

    def clean_icd11_code(self):
        return self.cleaned_data['icd11_code'].strip().upper()

