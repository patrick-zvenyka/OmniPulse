from datetime import date, timedelta
from decimal import Decimal
from django.utils import timezone
from rest_framework.test import APITestCase
from apps.patients.models import Patient
from apps.departments.models import Department, WardBed
from apps.practitioners.models import Practitioner
from apps.pharmacies.models import Pharmacy, PharmacyInventory
from apps.access_control.models import AuditLog


class HospitalEndToEndApiTests(APITestCase):
    def setUp(self):
        self.department = Department.objects.create(
            code='ER-01',
            name='Emergency Department',
            department_type='EMERGENCY',
            bed_capacity=2,
            available_beds=2,
        )
        self.bed = WardBed.objects.create(
            department=self.department,
            bed_number='ER-B01',
            status='AVAILABLE',
        )
        self.patient = Patient.objects.create(
            mrn='MRN-2026-0100',
            first_name='Alex',
            last_name='Smith',
            gender='M',
            date_of_birth=date(1985, 8, 20),
            address='456 Oak Ave',
            phone_number='555-0200',
        )
        self.practitioner = Practitioner.objects.create(
            employee_id='EMP-1001',
            license_number='LIC-9988',
            first_name='Elena',
            last_name='Rostova',
            email='elena.rostova@hospital.local',
            primary_specialty='Emergency Medicine',
        )
        self.pharmacy = Pharmacy.objects.create(
            department=self.department,
            unit_code='PHARM-ER',
            pharmacy_name='ER Satellite Pharmacy',
            pharmacy_type='EMERGENCY',
        )
        self.inventory = PharmacyInventory.objects.create(
            pharmacy=self.pharmacy,
            drug_code='AMOX-500',
            drug_name='Amoxicillin 500mg',
            batch_number='BATCH-01',
            dosage_form='Capsule',
            quantity_on_hand=50,
            reorder_level=10,
            expiry_date=timezone.localdate() + timedelta(days=180),
            unit_price=Decimal('2.50'),
        )

    def test_bed_assign_and_release(self):
        res = self.client.post(f'/api/departments/beds/{self.bed.id}/assign/', {
            'patient_id': self.patient.id,
        }, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['status'], 'OCCUPIED')

        rel = self.client.post(f'/api/departments/beds/{self.bed.id}/release/', {}, format='json')
        self.assertEqual(rel.status_code, 200)
        self.assertEqual(rel.data['status'], 'AVAILABLE')

    def test_encounter_clinical_flow_and_pharmacy_dispense(self):
        enc_res = self.client.post('/api/encounters/', {
            'encounter_number': 'ENC-2026-001',
            'encounter_type': 'EMERGENCY',
            'patient': self.patient.id,
            'practitioner': self.practitioner.id,
            'department': self.department.id,
            'chief_complaint': 'Fever and cough',
            'checked_in_at': timezone.now().isoformat(),
        }, format='json')
        self.assertEqual(enc_res.status_code, 201)
        enc_id = enc_res.data['id']

        vitals_res = self.client.post(f'/api/encounters/{enc_id}/vitals/', {
            'temperature_celsius': '38.50',
            'systolic_bp': 120,
            'diastolic_bp': 80,
            'oxygen_saturation_pct': '98.00',
        }, format='json')
        self.assertEqual(vitals_res.status_code, 201)

        diag_res = self.client.post(f'/api/encounters/{enc_id}/diagnoses/', {
            'icd11_code': 'ca40',
            'description': 'Acute bronchitis',
        }, format='json')
        self.assertEqual(diag_res.status_code, 201)
        self.assertEqual(diag_res.data['icd11_code'], 'CA40')

        disp_res = self.client.post('/api/pharmacies/dispensations/', {
            'dispensation_number': 'DISP-2026-001',
            'encounter': enc_id,
            'patient': self.patient.id,
            'prescriber': self.practitioner.id,
            'pharmacy': self.pharmacy.id,
            'items': [{
                'inventory_item': self.inventory.id,
                'quantity_dispensed': 10,
                'dosage_instructions': '1 capsule 3x daily for 7 days',
            }],
        }, format='json')
        self.assertEqual(disp_res.status_code, 201)
        disp_id = disp_res.data['id']

        action_res = self.client.post(f'/api/pharmacies/dispensations/{disp_id}/dispense/', {}, format='json')
        self.assertEqual(action_res.status_code, 200)
        self.assertEqual(action_res.data['status'], 'DISPENSED')
        self.inventory.refresh_from_db()
        self.assertEqual(self.inventory.quantity_on_hand, 40)

    def test_mortality_certification_and_break_glass_audit(self):
        bg_res = self.client.post('/api/access-control/break-glass/', {
            'override_code': 'BG-2026-001',
            'practitioner': self.practitioner.id,
            'patient': self.patient.id,
            'justification': 'Unconscious acute trauma arrival',
            'emergency_reason': 'Acute trauma',
        }, format='json')
        self.assertEqual(bg_res.status_code, 201)
        self.assertTrue(AuditLog.objects.filter(action='BREAK_GLASS', patient=self.patient).exists())

        death_res = self.client.post('/api/mortality/', {
            'registration_number': 'DTH-2026-001',
            'patient': self.patient.id,
            'date_of_death': timezone.now().isoformat(),
            'place_of_death_type': 'EMERGENCY',
            'department': self.department.id,
            'certifying_practitioner': self.practitioner.id,
        }, format='json')
        self.assertEqual(death_res.status_code, 201)
        death_id = death_res.data['id']

        self.client.post(f'/api/mortality/{death_id}/causes/', {
            'part': 'I',
            'line_type': 'IMMEDIATE_A',
            'condition_description': 'Cardiac arrest',
            'icd11_code': 'mc82',
            'interval_onset_to_death': '30 minutes',
        }, format='json')

        cert_res = self.client.post(f'/api/mortality/{death_id}/certify/', {}, format='json')
        self.assertEqual(cert_res.status_code, 200)
        self.assertEqual(cert_res.data['status'], 'CERTIFIED')
        self.patient.refresh_from_db()
        self.assertEqual(self.patient.status, 'DECEASED')
