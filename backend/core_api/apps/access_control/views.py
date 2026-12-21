from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response
from .models import Role, UserRoleMapping, BreakGlassOverride, PatientConsent, AuditLog, HospitalUser
from .serializers import (
    HospitalUserSerializer,
    RoleSerializer,
    UserRoleMappingSerializer,
    BreakGlassOverrideSerializer,
    PatientConsentSerializer,
    AuditLogSerializer,
)


class IsSystemAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and getattr(request.user, 'role', None) == 'SYSTEM_ADMIN'
        )


class StandardTenPagination(PageNumberPagination):
    page_size = 10


class HospitalUserViewSet(viewsets.ModelViewSet):
    queryset = HospitalUser.objects.select_related('department', 'practitioner').all()
    serializer_class = HospitalUserSerializer
    pagination_class = StandardTenPagination
    permission_classes = [IsAuthenticated, IsSystemAdmin]
    search_fields = ['username', 'first_name', 'last_name', 'email']

    def get_queryset(self):
        queryset = super().get_queryset()
        role_param = self.request.query_params.get('role')
        is_active = self.request.query_params.get('is_active')
        if role_param:
            queryset = queryset.filter(role=role_param)
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        return queryset

    def perform_create(self, serializer):
        staff = serializer.save()
        AuditLog.objects.create(
            actor_id=self.request.user.username,
            actor_role=self.request.user.role,
            action='CREATE',
            resource_type='HospitalUser',
            resource_id=staff.username,
            ip_address=self.request.META.get('REMOTE_ADDR'),
        )

    def perform_update(self, serializer):
        staff = serializer.save()
        AuditLog.objects.create(
            actor_id=self.request.user.username,
            actor_role=self.request.user.role,
            action='UPDATE',
            resource_type='HospitalUser',
            resource_id=staff.username,
            ip_address=self.request.META.get('REMOTE_ADDR'),
        )

    def perform_destroy(self, instance):
        username = instance.username
        instance.delete()
        AuditLog.objects.create(
            actor_id=self.request.user.username,
            actor_role=self.request.user.role,
            action='DELETE',
            resource_type='HospitalUser',
            resource_id=username,
            ip_address=self.request.META.get('REMOTE_ADDR'),
        )

    @action(detail=True, methods=['post'], url_path='toggle-active')
    def toggle_active(self, request, pk=None):
        staff = self.get_object()
        if staff.id == request.user.id:
            return Response(
                {'detail': 'You cannot deactivate your own active admin account.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        staff.is_active = not staff.is_active
        staff.save(update_fields=['is_active'])
        AuditLog.objects.create(
            actor_id=request.user.username,
            actor_role=request.user.role,
            action='UPDATE',
            resource_type='HospitalUser',
            resource_id=staff.username,
            ip_address=request.META.get('REMOTE_ADDR'),
        )
        return Response(HospitalUserSerializer(staff).data)

    @action(detail=True, methods=['post'], url_path='reset-password')
    def reset_password(self, request, pk=None):
        staff = self.get_object()
        new_password = request.data.get('password', '')
        if len(new_password) < 6:
            return Response(
                {'detail': 'Password must be at least 6 characters.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        staff.set_password(new_password)
        staff.save(update_fields=['password'])
        AuditLog.objects.create(
            actor_id=request.user.username,
            actor_role=request.user.role,
            action='UPDATE',
            resource_type='HospitalUserPassword',
            resource_id=staff.username,
            ip_address=request.META.get('REMOTE_ADDR'),
        )
        return Response({'detail': f'Password updated for {staff.username}.'})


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
    pagination_class = StandardTenPagination
    search_fields = ['override_code', 'patient__mrn', 'practitioner__last_name', 'emergency_reason']

    def get_queryset(self):
        queryset = super().get_queryset()
        is_active = self.request.query_params.get('is_active')
        reviewed = self.request.query_params.get('reviewed_by_auditor')
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        if reviewed is not None:
            queryset = queryset.filter(reviewed_by_auditor=reviewed.lower() == 'true')
        return queryset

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
    pagination_class = StandardTenPagination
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
        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        if date_from:
            queryset = queryset.filter(timestamp__date__gte=date_from)
        if date_to:
            queryset = queryset.filter(timestamp__date__lte=date_to)
        return queryset
