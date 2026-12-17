from django.db import transaction
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import DeathRegistration
from .serializers import (
    DeathRegistrationSerializer,
    CauseOfDeathSequenceSerializer,
    ContributingConditionSerializer,
)


class DeathRegistrationViewSet(viewsets.ModelViewSet):
    queryset = DeathRegistration.objects.select_related(
        'patient', 'department', 'certifying_practitioner'
    ).prefetch_related('cause_sequences', 'contributing_conditions').all()
    serializer_class = DeathRegistrationSerializer
    search_fields = ['registration_number', 'patient__mrn', 'patient__first_name', 'patient__last_name']

    def get_queryset(self):
        queryset = super().get_queryset()
        for param, field in (
            ('status', 'status'),
            ('place_of_death_type', 'place_of_death_type'),
            ('department', 'department_id'),
        ):
            val = self.request.query_params.get(param)
            if val:
                queryset = queryset.filter(**{field: val})
        return queryset

    @action(detail=True, methods=['get', 'post'], url_path='causes')
    def causes(self, request, pk=None):
        registration = self.get_object()
        if request.method == 'GET':
            return Response({
                'cause_sequences': CauseOfDeathSequenceSerializer(registration.cause_sequences.all(), many=True).data,
                'contributing_conditions': ContributingConditionSerializer(
                    registration.contributing_conditions.all(), many=True
                ).data,
            })

        part = request.data.get('part', 'I').upper()
        if part == 'II':
            serializer = ContributingConditionSerializer(data=request.data)
        else:
            serializer = CauseOfDeathSequenceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(death_registration=registration)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='certify')
    def certify(self, request, pk=None):
        with transaction.atomic():
            registration = DeathRegistration.objects.select_for_update().get(pk=pk)
            if not registration.certifying_practitioner:
                return Response(
                    {'detail': 'A certifying practitioner is required before certifying.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if not registration.cause_sequences.filter(line_type='IMMEDIATE_A').exists():
                return Response(
                    {'detail': 'Line (a) Immediate Cause of Death is required before certifying.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            registration.status = 'CERTIFIED'
            registration.save(update_fields=['status'])
            registration.patient.status = 'DECEASED'
            registration.patient.save(update_fields=['status', 'updated_at'])

        return Response(DeathRegistrationSerializer(registration).data)
