from django.utils import timezone
from rest_framework import serializers
from .models import AuditLog, BreakGlassOverride, HospitalUser, PatientConsent, Role, UserRoleMapping


class HospitalUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, allow_blank=False, min_length=6)
    department_name = serializers.CharField(source='department.name', read_only=True)
    role_label = serializers.CharField(source='get_role_display', read_only=True)

    class Meta:
        model = HospitalUser
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'role_label',
            'department',
            'department_name',
            'practitioner',
            'is_active',
            'is_staff',
            'date_joined',
            'last_login',
            'password',
        ]
        read_only_fields = ['id', 'date_joined', 'last_login']

    def validate(self, attrs):
        if not self.instance and not attrs.get('password'):
            raise serializers.ValidationError({'password': 'Password is required when creating a staff account.'})
        return attrs

    def create(self, validated_data):
        password = validated_data.pop('password')
        return HospitalUser.objects.create_user(password=password, **validated_data)

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance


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

