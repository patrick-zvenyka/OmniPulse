from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Encounter, Referral
from .serializers import (
    EncounterListSerializer,
    EncounterDetailSerializer,
    VitalSignSerializer,
    DiagnosisICD11Serializer,
    ReferralSerializer,
)


class EncounterViewSet(viewsets.ModelViewSet):
    queryset = Encounter.objects.select_related(
        'patient', 'practitioner', 'department'
    ).prefetch_related('vital_signs', 'diagnoses', 'referrals_initiated').all()
    search_fields = ['encounter_number', 'patient__mrn', 'patient__first_name', 'patient__last_name', 'chief_complaint']
    ordering_fields = ['checked_in_at', 'created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return EncounterListSerializer
        return EncounterDetailSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        for param, field in (
            ('encounter_type', 'encounter_type'),
            ('status', 'status'),
            ('department', 'department_id'),
            ('patient', 'patient_id'),
            ('practitioner', 'practitioner_id'),
        ):
            val = self.request.query_params.get(param)
            if val:
                queryset = queryset.filter(**{field: val})
        return queryset

    @action(detail=True, methods=['get', 'post'], url_path='vitals')
    def vitals(self, request, pk=None):
        encounter = self.get_object()
        if request.method == 'GET':
            return Response(VitalSignSerializer(encounter.vital_signs.all(), many=True).data)
        serializer = VitalSignSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(encounter=encounter)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get', 'post'], url_path='diagnoses')
    def diagnoses(self, request, pk=None):
        encounter = self.get_object()
        if request.method == 'GET':
            return Response(DiagnosisICD11Serializer(encounter.diagnoses.all(), many=True).data)
        serializer = DiagnosisICD11Serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(encounter=encounter)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get', 'post'], url_path='referrals')
    def referrals(self, request, pk=None):
        encounter = self.get_object()
        if request.method == 'GET':
            return Response(ReferralSerializer(encounter.referrals_initiated.all(), many=True).data)
        data = request.data.copy()
        data['encounter'] = encounter.id
        serializer = ReferralSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save(encounter=encounter)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ReferralViewSet(viewsets.ModelViewSet):
    queryset = Referral.objects.select_related('encounter', 'referring_practitioner', 'target_department').all()
    serializer_class = ReferralSerializer
    search_fields = ['referral_number', 'target_specialty', 'external_facility_name']

    def get_queryset(self):
        queryset = super().get_queryset()
        for param, field in (
            ('target_department', 'target_department_id'),
            ('priority', 'priority'),
            ('status', 'status'),
        ):
            val = self.request.query_params.get(param)
            if val:
                queryset = queryset.filter(**{field: val})
        return queryset
