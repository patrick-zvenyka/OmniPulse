from django.utils import timezone
from rest_framework import serializers
from .models import Role, UserRoleMapping, BreakGlassOverride, PatientConsent, AuditLog


class RoleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Role
        fields = ['id', 'name', 'description', 'capabilities', 'created_at']
        read_only_fields = ['id', 'created_at']

    def validate_capabilities(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError("Capabilities must be a JSON object.")
        return value


class UserRoleMappingSerializer(serializers.ModelSerializer):
    role_name = serializers.CharField(source='role.name', read_only=True)

    class Meta:
        model = UserRoleMapping
        fields = [
            'id',
            'user_identifier',
            'role',
            'role_name',
            'granted_by',
            'granted_at',
            'expires_at',
            'is_active',
        ]
        read_only_fields = ['id', 'granted_at']

    def validate_expires_at(self, value):
        if value and value <= timezone.now():
            raise serializers.ValidationError("Expiration timestamp must be in the future.")
        return value


class BreakGlassOverrideSerializer(serializers.ModelSerializer):
    practitioner_name = serializers.SerializerMethodField()
    patient_mrn = serializers.CharField(source='patient.mrn', read_only=True)

    class Meta:
        model = BreakGlassOverride
        fields = [
            'id',
            'override_code',
            'practitioner',
            'practitioner_name',
            'patient',
            'patient_mrn',
            'encounter',
            'justification',
            'emergency_reason',
            'initiated_at',
            'revoked_at',
            'is_active',
            'reviewed_by_auditor',
        ]
        read_only_fields = ['id', 'initiated_at', 'revoked_at']

    def get_practitioner_name(self, obj):
        return f"{obj.practitioner.first_name} {obj.practitioner.last_name}"

    def validate_justification(self, value):
        if len(value.strip()) < 5:
            raise serializers.ValidationError("Provide a clear clinical justification.")
        return value


class PatientConsentSerializer(serializers.ModelSerializer):
    patient_mrn = serializers.CharField(source='patient.mrn', read_only=True)

    class Meta:
        model = PatientConsent
        fields = ['id', 'patient', 'patient_mrn', 'consent_type', 'is_granted', 'notes', 'updated_at']
        read_only_fields = ['id', 'updated_at']


class AuditLogSerializer(serializers.ModelSerializer):
    patient_mrn = serializers.CharField(source='patient.mrn', read_only=True)

    class Meta:
        model = AuditLog
        fields = [
            'id',
            'actor_id',
            'actor_role',
            'action',
            'resource_type',
            'resource_id',
            'patient',
            'patient_mrn',
            'ip_address',
            'user_agent',
            'payload_hash',
            'timestamp',
        ]
        read_only_fields = fields

