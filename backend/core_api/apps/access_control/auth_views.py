from codecs import ignore_errors
from django.contrib.auth import authenticate
from django.db.models import Count, Sum
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.departments.models import Department, WardBed
from apps.encounters.models import DiagnosisICD11, Encounter, Referral, VitalSign
from apps.mortality.models import DeathRegistration
from apps.patients.models import Patient
from apps.pharmacies.models import MedicationDispensation
from apps.practitioners.models import Practitioner
from .models import AuditLog, BreakGlassOverride, HospitalUser, Role

SLUG_TO_ROLE = {slug: role for role, slug in HospitalUser.ROLE_SLUGS.items()}


def _serialize_user(user: HospitalUser):
    return {
        'id': user.id,
        'username': user.username,
        'full_name': user.get_full_name(),
        'role': user.role,
        'role_label': user.get_role_display(),
        'role_slug': user.role_slug,
        'dashboard_path': user.dashboard_path,
        'department_id': user.department_id,
        'department_name': user.department.name if user.department else None,
    }


def _dashboard_payload(role: str, user: HospitalUser):
    if role == 'SYSTEM_ADMIN':
        return {
            'role': role,
            'title': 'System Administration Dashboard',
            'metrics': {
                'staff_accounts': HospitalUser.objects.count(),
                'active_staff': HospitalUser.objects.filter(is_active=True).count(),
                'rbac_roles': Role.objects.count(),
                'audit_logs_total': AuditLog.objects.count(),
                'active_break_glass': BreakGlassOverride.objects.filter(is_active=True).count(),
                'total_patients': Patient.objects.count(),
                'total_departments': Department.objects.count(),
                'total_practitioners': Practitioner.objects.count(),
                'total_encounters': Encounter.objects.count(),
            },
            'role_distribution': list(
                HospitalUser.objects.values('role').annotate(count=Count('id')).order_by('role')
            ),
            'staff_users': list(
                HospitalUser.objects.values(
                    'id', 'username', 'first_name', 'last_name', 'role', 'is_active', 'is_staff', 'date_joined'
                ).order_by('username')
            ),
            'recent_audit_logs': list(
                AuditLog.objects.values('id', 'actor_id', 'action', 'resource_type', 'timestamp')[:5]
            ),
        }

    if role == 'MEDICAL_SUPERINTENDENT':
        bed_totals = Department.objects.aggregate(
            total_capacity=Sum('bed_capacity'),
            total_available=Sum('available_beds'),
        )
        total_cap = bed_totals['total_capacity'] or 0
        total_avail = bed_totals['total_available'] or 0
        return {
            'role': role,
            'title': 'Medical Superintendent Executive Dashboard',
            'metrics': {
                'total_patients': Patient.objects.count(),
                'admitted_patients': Patient.objects.filter(status='ADMITTED').count(),
                'active_encounters': Encounter.objects.filter(status='IN_PROGRESS').count(),
                'practitioners_active': Practitioner.objects.filter(status='ACTIVE').count(),
                'mortality_drafts': DeathRegistration.objects.filter(status='DRAFT').count(),
                'certified_deaths': DeathRegistration.objects.filter(status='CERTIFIED').count(),
                'bed_capacity': total_cap,
                'beds_available': total_avail,
                'beds_occupied': max(0, total_cap - total_avail),
            },
            'pending_referrals': list(
                Referral.objects.filter(status='PENDING').values(
                    'id', 'referral_number', 'target_specialty', 'priority', 'created_at'
                )[:5]
            ),
        }

    if role == 'MATRON':
        return {
            'role': role,
            'title': 'Matron Nursing & Ward Operations Dashboard',
            'metrics': {
                'admitted_patients': Patient.objects.filter(status='ADMITTED').count(),
                'occupied_beds': WardBed.objects.filter(status='OCCUPIED').count(),
                'available_beds': WardBed.objects.filter(status='AVAILABLE').count(),
                'nurses_count': HospitalUser.objects.filter(role='NURSE', is_active=True).count(),
                'student_nurses_count': HospitalUser.objects.filter(role='STUDENT_NURSE', is_active=True).count(),
                'active_inpatient_encounters': Encounter.objects.filter(
                    encounter_type='INPATIENT', status='IN_PROGRESS'
                ).count(),
            },
            'nursing_staff': list(
                HospitalUser.objects.filter(role__in=['MATRON', 'NURSE', 'STUDENT_NURSE'])
                .select_related('department')
                .values('id', 'username', 'first_name', 'last_name', 'role', 'department__name', 'is_active')
                .order_by('role', 'username')
            ),
            'wards': list(
                Department.objects.filter(is_active=True).values(
                    'id', 'code', 'name', 'bed_capacity', 'available_beds'
                )[:8]
            ),
        }

    if role == 'DOCTOR':
        return {
            'role': role,
            'title': 'Doctor Clinical Dashboard',
            'metrics': {
                'in_progress_encounters': Encounter.objects.filter(status='IN_PROGRESS').count(),
                'diagnoses_recorded': DiagnosisICD11.objects.count(),
                'pending_referrals': Referral.objects.filter(status='PENDING').count(),
                'pending_prescriptions': MedicationDispensation.objects.filter(status='PRESCRIBED').count(),
            },
            'active_encounters': list(
                Encounter.objects.filter(status='IN_PROGRESS')
                .select_related('patient', 'department')
                .values(
                    'id',
                    'encounter_number',
                    'encounter_type',
                    'patient__mrn',
                    'department__name',
                    'chief_complaint',
                )[:8]
            ),
        }

    if role == 'NURSE':
        return {
            'role': role,
            'title': 'Nurse Station & Ward Care Dashboard',
            'metrics': {
                'admitted_patients': Patient.objects.filter(status='ADMITTED').count(),
                'inpatient_encounters': Encounter.objects.filter(
                    encounter_type__in=['INPATIENT', 'EMERGENCY'], status='IN_PROGRESS'
                ).count(),
                'occupied_beds': WardBed.objects.filter(status='OCCUPIED').count(),
                'vitals_recorded_total': VitalSign.objects.count(),
            },
            'recent_vitals': list(
                VitalSign.objects.select_related('encounter__patient').values(
                    'id',
                    'encounter__encounter_number',
                    'encounter__patient__mrn',
                    'temperature_celsius',
                    'systolic_bp',
                    'diastolic_bp',
                    'oxygen_saturation_pct',
                    'recorded_at',
                )[:8]
            ),
        }

    # STUDENT_NURSE
    return {
        'role': role,
        'title': 'Student Nurse Supervised Clinical Dashboard',
        'metrics': {
            'supervised_inpatients': Encounter.objects.filter(status='IN_PROGRESS').count(),
            'available_ward_beds': WardBed.objects.filter(status='AVAILABLE').count(),
            'recent_vitals_logged': VitalSign.objects.count(),
        },
        'assigned_department': user.department.name if user.department else 'General Rotation',
        'triage_queue': list(
            Encounter.objects.filter(status='IN_PROGRESS')
            .select_related('patient', 'department')
            .values('id', 'encounter_number', 'patient__mrn', 'department__name', 'encounter_type')[:6]
        ),
    }


class RoleLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, role_slug: str):
        expected_role = SLUG_TO_ROLE.get(role_slug)
        if not expected_role:
            return Response({'detail': 'Unknown user role.'}, status=status.HTTP_404_NOT_FOUND)

        username = request.data.get('username', '').strip()
        password = request.data.get('password', '')
        user = authenticate(request, username=username, password=password)
        if not user:
            return Response({'detail': 'Invalid username or password.'}, status=status.HTTP_401_UNAUTHORIZED)

        if not user.is_active:
            return Response({'detail': 'Account is inactive.'}, status=status.HTTP_403_FORBIDDEN)

        if user.role != expected_role:
            return Response(
                {'detail': f'Account role ({user.get_role_display()}) cannot sign in via {role_slug} endpoint.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        token, _ = Token.objects.get_or_create(user=user)
        AuditLog.objects.create(
            actor_id=user.username,
            actor_role=user.role,
            action='READ',
            resource_type='RoleAuth',
            resource_id=role_slug,
            ip_address=request.META.get('REMOTE_ADDR'),
            user_agent=request.META.get('HTTP_USER_AGENT', ''),
        )
        return Response({'token': token.key, 'user': _serialize_user(user)})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(_serialize_user(request.user))


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({'detail': 'Logged out.'})


class RoleDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, role_slug: str):
        expected_role = SLUG_TO_ROLE.get(role_slug)
        if not expected_role:
            return Response({'detail': 'Unknown dashboard role.'}, status=status.HTTP_404_NOT_FOUND)

        if request.user.role != expected_role:
            return Response(
                {'detail': f'Access denied for {request.user.get_role_display()} on {role_slug} dashboard.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response(_dashboard_payload(expected_role, request.user))
