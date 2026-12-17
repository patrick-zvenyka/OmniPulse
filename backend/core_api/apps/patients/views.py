from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Patient, BirthRecord, PatientDemographics
from .serializers import (
    PatientListSerializer,
    PatientDetailSerializer,
    PatientDemographicsSerializer,
    BiometricDataSerializer,
    BirthRecordSerializer,
)


class PatientViewSet(viewsets.ModelViewSet):
    queryset = Patient.objects.all().select_related('demographics').prefetch_related('biometrics')
    search_fields = ['mrn', 'first_name', 'last_name', 'phone_number', 'national_id']
    ordering_fields = ['created_at', 'last_name', 'mrn']

    def get_serializer_class(self):
        if self.action == 'list':
            return PatientListSerializer
        return PatientDetailSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        status_param = self.request.query_params.get('status')
        gender_param = self.request.query_params.get('gender')
        blood_type_param = self.request.query_params.get('blood_type')
        if status_param:
            queryset = queryset.filter(status=status_param)
        if gender_param:
            queryset = queryset.filter(gender=gender_param)
        if blood_type_param:
            queryset = queryset.filter(blood_type=blood_type_param)
        return queryset

    @action(detail=True, methods=['get', 'put'], url_path='demographics')
    def demographics(self, request, pk=None):
        patient = self.get_object()
        if request.method == 'GET':
            demographics = getattr(patient, 'demographics', None)
            if not demographics:
                return Response({}, status=status.HTTP_200_OK)
            return Response(PatientDemographicsSerializer(demographics).data)

        demographics, _ = PatientDemographics.objects.get_or_create(patient=patient)
        serializer = PatientDemographicsSerializer(demographics, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save(patient=patient)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], url_path='biometrics')
    def biometrics(self, request, pk=None):
        patient = self.get_object()
        serializer = BiometricDataSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(patient=patient)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class BirthRecordViewSet(viewsets.ModelViewSet):
    queryset = BirthRecord.objects.select_related('mother', 'father').all()
    serializer_class = BirthRecordSerializer
    search_fields = ['record_number', 'child_first_name', 'child_last_name', 'delivery_ward']
    ordering_fields = ['created_at', 'date_of_birth']
