from datetime import date, timedelta
from rest_framework.test import APITestCase
from django.utils import timezone
from .forms import PatientForm
from .models import Patient


class PatientApiAndFormTests(APITestCase):
    def test_health_endpoints(self):
        for url in ('/', '/api/health/'):
            res = self.client.get(url)
            self.assertEqual(res.status_code, 200)
            self.assertEqual(res.json()['deployment_mode'], 'local')
            self.assertEqual(res.json()['status'], 'ok')

    def test_patient_crud_and_demographics(self):
        res = self.client.post('/api/patients/', {
            'mrn': 'mrn-2026-001',
            'first_name': 'Jane',
            'last_name': 'Doe',
            'gender': 'F',
            'date_of_birth': '1990-05-14',
            'blood_type': 'O+',
            'address': '123 Hospital Rd',
            'phone_number': '+1-555-0100',
        }, format='json')
        self.assertEqual(res.status_code, 201)
        patient_id = res.data['id']
        self.assertEqual(res.data['mrn'], 'MRN-2026-001')

        demo_res = self.client.put(f'/api/patients/{patient_id}/demographics/', {
            'insurance_provider': 'Local Health',
            'emergency_contact_name': 'John Doe',
            'emergency_contact_phone': '+1-555-0101',
        }, format='json')
        self.assertEqual(demo_res.status_code, 200)
        self.assertEqual(demo_res.data['insurance_provider'], 'Local Health')

    def test_patient_form_validation(self):
        form = PatientForm(data={
            'mrn': 'MRN-2026-002',
            'first_name': 'Future',
            'last_name': 'Baby',
            'gender': 'M',
            'date_of_birth': timezone.localdate() + timedelta(days=5),
            'blood_type': 'UNKNOWN',
            'address': '123 Main St',
            'phone_number': '555-1234',
            'status': 'ACTIVE',
        })
        self.assertFalse(form.is_valid())
        self.assertIn('date_of_birth', form.errors)
