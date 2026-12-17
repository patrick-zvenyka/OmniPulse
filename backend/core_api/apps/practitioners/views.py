from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Practitioner, ClinicalRoleAssignment
from .serializers import (
    PractitionerListSerializer,
    PractitionerDetailSerializer,
    ProfessionalCouncilCredentialSerializer,
    ClinicalRoleAssignmentSerializer,
)


class PractitionerViewSet(viewsets.ModelViewSet):
    queryset = Practitioner.objects.prefetch_related('council_credentials', 'role_assignments__department').all()
    search_fields = ['employee_id', 'license_number', 'first_name', 'last_name', 'primary_specialty']
    ordering_fields = ['last_name', 'employee_id', 'created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return PractitionerListSerializer
        return PractitionerDetailSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)
        return queryset

    @action(detail=True, methods=['get', 'post'], url_path='credentials')
    def credentials(self, request, pk=None):
        practitioner = self.get_object()
        if request.method == 'GET':
            return Response(ProfessionalCouncilCredentialSerializer(practitioner.council_credentials.all(), many=True).data)
        serializer = ProfessionalCouncilCredentialSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(practitioner=practitioner)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get', 'post'], url_path='assignments')
    def assignments(self, request, pk=None):
        practitioner = self.get_object()
        if request.method == 'GET':
            return Response(
                ClinicalRoleAssignmentSerializer(practitioner.role_assignments.select_related('department').all(), many=True).data
            )
        serializer = ClinicalRoleAssignmentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(practitioner=practitioner)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ClinicalRoleAssignmentViewSet(viewsets.ModelViewSet):
    queryset = ClinicalRoleAssignment.objects.select_related('practitioner', 'department').all()
    serializer_class = ClinicalRoleAssignmentSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        department_id = self.request.query_params.get('department')
        is_active = self.request.query_params.get('is_active')
        if department_id:
            queryset = queryset.filter(department_id=department_id)
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        return queryset
