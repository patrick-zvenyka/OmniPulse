from rest_framework import serializers
from .models import Department, WardBed


class WardBedSerializer(serializers.ModelSerializer):
    current_patient_mrn = serializers.CharField(source='current_patient.mrn', read_only=True)
    current_patient_name = serializers.SerializerMethodField()

    class Meta:
        model = WardBed
        fields = [
            'id',
            'department',
            'bed_number',
            'room_number',
            'status',
            'current_patient',
            'current_patient_mrn',
            'current_patient_name',
            'updated_at',
        ]
        read_only_fields = ['id', 'updated_at']

    def get_current_patient_name(self, obj):
        if obj.current_patient:
            return f"{obj.current_patient.first_name} {obj.current_patient.last_name}"
        return None

    def validate(self, attrs):
        status_val = attrs.get('status', getattr(self.instance, 'status', 'AVAILABLE'))
        patient = attrs.get('current_patient', getattr(self.instance, 'current_patient', None))
        if status_val == 'OCCUPIED' and not patient:
            raise serializers.ValidationError("A patient must be assigned when bed status is OCCUPIED.")
        if status_val == 'AVAILABLE' and patient:
            raise serializers.ValidationError("An AVAILABLE bed cannot have an assigned patient.")
        return attrs


class DepartmentListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = [
            'id',
            'code',
            'name',
            'department_type',
            'building_wing',
            'floor',
            'bed_capacity',
            'available_beds',
            'extension_number',
            'is_active',
        ]


class DepartmentDetailSerializer(serializers.ModelSerializer):
    beds = WardBedSerializer(many=True, read_only=True)

    class Meta:
        model = Department
        fields = [
            'id',
            'code',
            'name',
            'department_type',
            'building_wing',
            'floor',
            'bed_capacity',
            'available_beds',
            'extension_number',
            'contact_email',
            'is_active',
            'beds',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        capacity = attrs.get('bed_capacity', getattr(self.instance, 'bed_capacity', 0))
        available = attrs.get('available_beds', getattr(self.instance, 'available_beds', 0))
        if available > capacity:
            raise serializers.ValidationError("Available beds cannot exceed bed capacity.")
        return attrs

