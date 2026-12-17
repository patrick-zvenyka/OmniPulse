from django.utils import timezone
from rest_framework import serializers
from .models import DeathRegistration, CauseOfDeathSequence, ContributingCondition


class CauseOfDeathSequenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = CauseOfDeathSequence
        fields = [
            'id',
            'death_registration',
            'line_type',
            'condition_description',
            'icd11_code',
            'interval_onset_to_death',
        ]
        read_only_fields = ['id', 'death_registration']

    def validate_icd11_code(self, value):
        return value.strip().upper()


class ContributingConditionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContributingCondition
        fields = [
            'id',
            'death_registration',
            'condition_description',
            'icd11_code',
            'interval_onset_to_death',
        ]
        read_only_fields = ['id', 'death_registration']

    def validate_icd11_code(self, value):
        return value.strip().upper()


class DeathRegistrationSerializer(serializers.ModelSerializer):
    cause_sequences = CauseOfDeathSequenceSerializer(many=True, read_only=True)
    contributing_conditions = ContributingConditionSerializer(many=True, read_only=True)
    patient_mrn = serializers.CharField(source='patient.mrn', read_only=True)
    certifying_practitioner_name = serializers.SerializerMethodField()

    class Meta:
        model = DeathRegistration
        fields = [
            'id',
            'registration_number',
            'patient',
            'patient_mrn',
            'date_of_death',
            'place_of_death_type',
            'department',
            'certifying_practitioner',
            'certifying_practitioner_name',
            'registration_date',
            'status',
            'cause_sequences',
            'contributing_conditions',
        ]
        read_only_fields = ['id', 'registration_date']

    def get_certifying_practitioner_name(self, obj):
        if obj.certifying_practitioner:
            return f"{obj.certifying_practitioner.first_name} {obj.certifying_practitioner.last_name}"
        return None

    def validate(self, attrs):
        dod = attrs.get('date_of_death', getattr(self.instance, 'date_of_death', None))
        patient = attrs.get('patient', getattr(self.instance, 'patient', None))
        if dod and dod > timezone.now():
            raise serializers.ValidationError("Date of death cannot be in the future.")
        if dod and patient and dod.date() < patient.date_of_birth:
            raise serializers.ValidationError("Date of death cannot precede patient's date of birth.")
        return attrs

