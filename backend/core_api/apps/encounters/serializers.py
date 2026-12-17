from rest_framework import serializers
from .models import Encounter, VitalSign, DiagnosisICD11, Referral


class VitalSignSerializer(serializers.ModelSerializer):
    class Meta:
        model = VitalSign
        fields = [
            'id',
            'encounter',
            'temperature_celsius',
            'systolic_bp',
            'diastolic_bp',
            'heart_rate_bpm',
            'respiratory_rate_bpm',
            'oxygen_saturation_pct',
            'height_cm',
            'weight_kg',
            'recorded_at',
        ]
        read_only_fields = ['id', 'encounter', 'recorded_at']

    def validate(self, attrs):
        spo2 = attrs.get('oxygen_saturation_pct')
        if spo2 is not None and (spo2 < 0 or spo2 > 100):
            raise serializers.ValidationError("Oxygen saturation must be between 0 and 100%.")
        systolic = attrs.get('systolic_bp')
        diastolic = attrs.get('diastolic_bp')
        if systolic is not None and diastolic is not None and systolic <= diastolic:
            raise serializers.ValidationError("Systolic BP must be greater than Diastolic BP.")
        return attrs


class DiagnosisICD11Serializer(serializers.ModelSerializer):
    class Meta:
        model = DiagnosisICD11
        fields = ['id', 'encounter', 'icd11_code', 'description', 'diagnosis_type', 'recorded_at']
        read_only_fields = ['id', 'encounter', 'recorded_at']

    def validate_icd11_code(self, value):
        return value.strip().upper()


class ReferralSerializer(serializers.ModelSerializer):
    target_department_name = serializers.CharField(source='target_department.name', read_only=True)

    class Meta:
        model = Referral
        fields = [
            'id',
            'referral_number',
            'encounter',
            'referring_practitioner',
            'target_department',
            'target_department_name',
            'external_facility_name',
            'target_specialty',
            'reason',
            'priority',
            'status',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def validate(self, attrs):
        if not attrs.get('target_department') and not attrs.get('external_facility_name'):
            raise serializers.ValidationError("Specify either target_department or external_facility_name.")
        return attrs


class EncounterListSerializer(serializers.ModelSerializer):
    patient_mrn = serializers.CharField(source='patient.mrn', read_only=True)
    patient_name = serializers.SerializerMethodField()
    practitioner_name = serializers.SerializerMethodField()
    department_name = serializers.CharField(source='department.name', read_only=True)

    class Meta:
        model = Encounter
        fields = [
            'id',
            'encounter_number',
            'encounter_type',
            'patient',
            'patient_mrn',
            'patient_name',
            'practitioner',
            'practitioner_name',
            'department',
            'department_name',
            'status',
            'checked_in_at',
            'discharged_at',
        ]

    def get_patient_name(self, obj):
        return f"{obj.patient.first_name} {obj.patient.last_name}"

    def get_practitioner_name(self, obj):
        if obj.practitioner:
            return f"{obj.practitioner.first_name} {obj.practitioner.last_name}"
        return None


class EncounterDetailSerializer(serializers.ModelSerializer):
    vital_signs = VitalSignSerializer(many=True, read_only=True)
    diagnoses = DiagnosisICD11Serializer(many=True, read_only=True)
    referrals_initiated = ReferralSerializer(many=True, read_only=True)

    class Meta:
        model = Encounter
        fields = [
            'id',
            'encounter_number',
            'encounter_type',
            'patient',
            'practitioner',
            'department',
            'status',
            'chief_complaint',
            'checked_in_at',
            'discharged_at',
            'vital_signs',
            'diagnoses',
            'referrals_initiated',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        checked_in = attrs.get('checked_in_at', getattr(self.instance, 'checked_in_at', None))
        discharged = attrs.get('discharged_at', getattr(self.instance, 'discharged_at', None))
        if checked_in and discharged and discharged < checked_in:
            raise serializers.ValidationError("Discharged time cannot be earlier than check-in time.")
        return attrs

