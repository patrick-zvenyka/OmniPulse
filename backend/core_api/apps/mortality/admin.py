from django.contrib import admin
from .forms import DeathRegistrationForm, CauseOfDeathSequenceForm, ContributingConditionForm
from .models import DeathRegistration, CauseOfDeathSequence, ContributingCondition


@admin.register(DeathRegistration)
class DeathRegistrationAdmin(admin.ModelAdmin):
    form = DeathRegistrationForm
    list_display = ('registration_number', 'patient', 'date_of_death', 'place_of_death_type', 'department', 'certifying_practitioner', 'status', 'registration_date')
    search_fields = ('registration_number', 'patient__mrn', 'patient__first_name', 'patient__last_name')
    list_filter = ('place_of_death_type', 'status', 'department')


@admin.register(CauseOfDeathSequence)
class CauseOfDeathSequenceAdmin(admin.ModelAdmin):
    form = CauseOfDeathSequenceForm
    list_display = ('death_registration', 'line_type', 'icd11_code', 'interval_onset_to_death')
    search_fields = ('icd11_code', 'condition_description', 'death_registration__registration_number')
    list_filter = ('line_type',)


@admin.register(ContributingCondition)
class ContributingConditionAdmin(admin.ModelAdmin):
    form = ContributingConditionForm
    list_display = ('death_registration', 'icd11_code', 'interval_onset_to_death')
    search_fields = ('icd11_code', 'condition_description', 'death_registration__registration_number')
