from django.utils import timezone
from rest_framework import serializers
from .models import Patient, BirthRecord, PatientDemographics, BiometricData


class PatientDemographicsSerializer(serializers.ModelSerializer):
    class Meta:
        model = PatientDemographics
        exclude = ['patient']


class BiometricDataSerializer(serializers.ModelSerializer):
    class Meta:
        model = BiometricData
        fields = ['id', 'biometric_type', 'template_hash', 'quality_score', 'captured_at']
        read_only_fields = ['id', 'captured_at']


class PatientListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Patient
        fields = [
            'id',
            'mrn',
            'first_name',
            'last_name',
            'gender',
            'date_of_birth',
            'blood_type',
            'status',
        ]


class PatientDetailSerializer(serializers.ModelSerializer):
    demographics = PatientDemographicsSerializer(read_only=True)
    biometrics = BiometricDataSerializer(many=True, read_only=True)

    class Meta:
        model = Patient
        fields = [
            'id',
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
            'biometric_hash',
            'status',
            'demographics',
            'biometrics',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate_mrn(self, value):
        return value.strip().upper()

    def validate_date_of_birth(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("Date of birth cannot be in the future.")
        return value


class BirthRecordSerializer(serializers.ModelSerializer):
    mother_mrn = serializers.CharField(source='mother.mrn', read_only=True)
    father_mrn = serializers.CharField(source='father.mrn', read_only=True)

    class Meta:
        model = BirthRecord
        fields = [
            'id',
            'record_number',
            'child_first_name',
            'child_last_name',
            'gender',
            'date_of_birth',
            'mother',
            'mother_mrn',
            'father',
            'father_mrn',
            'delivery_ward',
            'attending_clinician',
            'status',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def validate(self, attrs):
        mother = attrs.get('mother')
        father = attrs.get('father')
        if mother and father and mother == father:
            raise serializers.ValidationError("Mother and father must be distinct patients.")
        return attrs

