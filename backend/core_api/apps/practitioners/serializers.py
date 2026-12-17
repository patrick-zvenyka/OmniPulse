from rest_framework import serializers
from .models import Practitioner, ProfessionalCouncilCredential, ClinicalRoleAssignment


class ProfessionalCouncilCredentialSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProfessionalCouncilCredential
        fields = [
            'id',
            'practitioner',
            'council_name',
            'registration_number',
            'cadre',
            'date_issued',
            'expiry_date',
            'status',
        ]
        read_only_fields = ['id', 'practitioner']

    def validate(self, attrs):
        date_issued = attrs.get('date_issued')
        expiry_date = attrs.get('expiry_date')
        if date_issued and expiry_date and expiry_date <= date_issued:
            raise serializers.ValidationError("Expiry date must be after date issued.")
        return attrs


class ClinicalRoleAssignmentSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    department_code = serializers.CharField(source='department.code', read_only=True)

    class Meta:
        model = ClinicalRoleAssignment
        fields = [
            'id',
            'practitioner',
            'department',
            'department_name',
            'department_code',
            'role_title',
            'start_date',
            'end_date',
            'is_active',
        ]
        read_only_fields = ['id', 'practitioner']

    def validate(self, attrs):
        start_date = attrs.get('start_date')
        end_date = attrs.get('end_date')
        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError("End date cannot be earlier than start date.")
        return attrs


class PractitionerListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Practitioner
        fields = [
            'id',
            'employee_id',
            'license_number',
            'first_name',
            'last_name',
            'primary_specialty',
            'status',
        ]


class PractitionerDetailSerializer(serializers.ModelSerializer):
    council_credentials = ProfessionalCouncilCredentialSerializer(many=True, read_only=True)
    role_assignments = ClinicalRoleAssignmentSerializer(many=True, read_only=True)

    class Meta:
        model = Practitioner
        fields = [
            'id',
            'employee_id',
            'license_number',
            'first_name',
            'last_name',
            'email',
            'phone_number',
            'primary_specialty',
            'status',
            'council_credentials',
            'role_assignments',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

