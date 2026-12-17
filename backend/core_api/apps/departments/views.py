from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from apps.patients.models import Patient
from .models import Department, WardBed
from .serializers import DepartmentListSerializer, DepartmentDetailSerializer, WardBedSerializer


def _sync_available_beds(department: Department):
    total_beds = department.beds.count()
    if total_beds > 0:
        department.available_beds = department.beds.filter(status='AVAILABLE').count()
        department.save(update_fields=['available_beds', 'updated_at'])


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.prefetch_related('beds__current_patient').all()
    search_fields = ['code', 'name', 'building_wing']
    ordering_fields = ['name', 'code', 'bed_capacity']

    def get_serializer_class(self):
        if self.action == 'list':
            return DepartmentListSerializer
        return DepartmentDetailSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        dept_type = self.request.query_params.get('department_type')
        is_active = self.request.query_params.get('is_active')
        if dept_type:
            queryset = queryset.filter(department_type=dept_type)
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        return queryset

    @action(detail=True, methods=['get'], url_path='beds')
    def beds(self, request, pk=None):
        department = self.get_object()
        serializer = WardBedSerializer(department.beds.select_related('current_patient').all(), many=True)
        return Response(serializer.data)


class WardBedViewSet(viewsets.ModelViewSet):
    queryset = WardBed.objects.select_related('department', 'current_patient').all()
    serializer_class = WardBedSerializer
    search_fields = ['bed_number', 'room_number', 'department__code', 'current_patient__mrn']

    def get_queryset(self):
        queryset = super().get_queryset()
        department_id = self.request.query_params.get('department')
        status_param = self.request.query_params.get('status')
        if department_id:
            queryset = queryset.filter(department_id=department_id)
        if status_param:
            queryset = queryset.filter(status=status_param)
        return queryset

    @action(detail=True, methods=['post'], url_path='assign')
    def assign(self, request, pk=None):
        patient_id = request.data.get('patient_id')
        if not patient_id:
            return Response({'detail': 'patient_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        with transaction.atomic():
            bed = WardBed.objects.select_for_update().get(pk=pk)
            if bed.status != 'AVAILABLE':
                return Response({'detail': 'Bed is not available.'}, status=status.HTTP_400_BAD_REQUEST)
            patient = get_object_or_404(Patient, pk=patient_id)
            bed.current_patient = patient
            bed.status = 'OCCUPIED'
            bed.save()
            _sync_available_beds(bed.department)

        return Response(WardBedSerializer(bed).data)

    @action(detail=True, methods=['post'], url_path='release')
    def release(self, request, pk=None):
        with transaction.atomic():
            bed = WardBed.objects.select_for_update().get(pk=pk)
            bed.current_patient = None
            bed.status = 'AVAILABLE'
            bed.save()
            _sync_available_beds(bed.department)

        return Response(WardBedSerializer(bed).data)
