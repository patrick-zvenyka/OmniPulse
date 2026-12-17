from datetime import date
from django.test import TestCase
from django.utils import timezone
from apps.patients.models import Patient
from apps.departments.models import Department, WardBed
from apps.practitioners.models import Practitioner, ClinicalRoleAssignment
from apps.encounters.models import Encounter, VitalSign, DiagnosisICD11, Referral
from apps.access_control.models import PatientConsent, BreakGlassOverride


class HospitalClinicalWorkflowTests(TestCase):
    def setUp(self):
        self.department = Department.objects.create(
            code='ER-01',
            name='Emergency Department',
            department_type='EMERGENCY',
            bed_capacity=20,
            available_beds=19,
        )
        self.patient = Patient.objects.create(
            mrn='MRN-2026-0002',
            first_name='Alex',
            last_name='Smith',
            gender='M',
            date_of_birth=date(1985, 8, 20),
            address='456 Oak Ave',
        )
        self.practitioner = Practitioner.objects.create(
            employee_id='EMP-1001',
            license_number='LIC-9988',
            first_name='Elena',
            last_name='Rostova',
            email='elena.rostova@hospital.local',
            primary_specialty='Emergency Medicine',
        )

    def test_encounter_vitals_diagnosis_and_bed_assignment(self):
        ClinicalRoleAssignment.objects.create(
            practitioner=self.practitioner,
            department=self.department,
            role_title='Attending Physician',
            start_date=date(2026, 1, 1),
        )
        bed = WardBed.objects.create(
            department=self.department,
            bed_number='ER-B01',
            status='OCCUPIED',
            current_patient=self.patient,
        )
        encounter = Encounter.objects.create(
            encounter_number='ENC-2026-001',
            encounter_type='EMERGENCY',
            patient=self.patient,
            practitioner=self.practitioner,
            department=self.department,
            chief_complaint='Acute chest pain',
            checked_in_at=timezone.now(),
        )
        vitals = VitalSign.objects.create(
            encounter=encounter,
            systolic_bp=135,
            diastolic_bp=85,
            heart_rate_bpm=92,
        )
        diagnosis = DiagnosisICD11.objects.create(
            encounter=encounter,
            icd11_code='BA40',
            description='Angina pectoris',
        )
        referral = Referral.objects.create(
            referral_number='REF-2026-001',
            encounter=encounter,
            referring_practitioner=self.practitioner,
            target_department=self.department,
            target_specialty='Cardiology',
            reason='Cardiology consult',
        )
        consent = PatientConsent.objects.create(patient=self.patient)
        override = BreakGlassOverride.objects.create(
            override_code='BG-001',
            practitioner=self.practitioner,
            patient=self.patient,
            encounter=encounter,
            justification='Unconscious patient',
            emergency_reason='Acute cardiac event',
        )

        self.assertEqual(bed.current_patient, self.patient)
        self.assertEqual(vitals.encounter, encounter)
        self.assertEqual(diagnosis.icd11_code, 'BA40')
        self.assertEqual(referral.target_department, self.department)
        self.assertTrue(consent.is_granted)
        self.assertTrue(override.is_active)
