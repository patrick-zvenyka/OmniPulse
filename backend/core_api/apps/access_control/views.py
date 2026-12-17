from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Role, UserRoleMapping, BreakGlassOverride, PatientConsent, AuditLog
from .serializers import (
    RoleSerializer,
    UserRoleMappingSerializer,
    BreakGlassOverrideSerializer,
    PatientConsentSerializer,
    AuditLogSerializer,
)


class RoleViewSet(viewsets.ModelViewSet):
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    search_fields = ['name', 'description']


class UserRoleMappingViewSet(viewsets.ModelViewSet):
    queryset = UserRoleMapping.objects.select_related('role').all()
    serializer_class = UserRoleMappingSerializer
    search_fields = ['user_identifier', 'role__name']

    def get_queryset(self):
        queryset = super().get_queryset()
        user_id = self.request.query_params.get('user_identifier')
        is_active = self.request.query_params.get('is_active')
        if user_id:
            queryset = queryset.filter(user_identifier=user_id)
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        return queryset


class BreakGlassOverrideViewSet(viewsets.ModelViewSet):
    queryset = BreakGlassOverride.objects.select_related('practitioner', 'patient', 'encounter').all()
    serializer_class = BreakGlassOverrideSerializer
    search_fields = ['override_code', 'patient__mrn', 'practitioner__last_name', 'emergency_reason']

    def perform_create(self, serializer):
        override = serializer.save()
        AuditLog.objects.create(
            actor_id=override.practitioner.employee_id,
            actor_role='PRACTITIONER',
            action='BREAK_GLASS',
            resource_type='Patient',
            resource_id=override.patient.mrn,
            patient=override.patient,
            ip_address=self.request.META.get('REMOTE_ADDR'),
            user_agent=self.request.META.get('HTTP_USER_AGENT', ''),
        )

    @action(detail=True, methods=['post'], url_path='revoke')
    def revoke(self, request, pk=None):
        override = self.get_object()
        override.is_active = False
        override.revoked_at = timezone.now()
        override.save(update_fields=['is_active', 'revoked_at'])
        return Response(BreakGlassOverrideSerializer(override).data)

    @action(detail=True, methods=['post'], url_path='mark-reviewed')
    def mark_reviewed(self, request, pk=None):
        override = self.get_object()
        override.reviewed_by_auditor = True
        override.save(update_fields=['reviewed_by_auditor'])
        return Response(BreakGlassOverrideSerializer(override).data)


class PatientConsentViewSet(viewsets.ModelViewSet):
    queryset = PatientConsent.objects.select_related('patient').all()
    serializer_class = PatientConsentSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        patient_id = self.request.query_params.get('patient')
        if patient_id:
            queryset = queryset.filter(patient_id=patient_id)
        return queryset


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related('patient').all()
    serializer_class = AuditLogSerializer
    search_fields = ['actor_id', 'resource_type', 'resource_id', 'patient__mrn']

    def get_queryset(self):
        queryset = super().get_queryset()
        for param, field in (
            ('actor_id', 'actor_id'),
            ('action', 'action'),
            ('resource_type', 'resource_type'),
            ('patient', 'patient_id'),
        ):
            val = self.request.query_params.get(param)
            if val:
                queryset = queryset.filter(**{field: val})
        return queryset
