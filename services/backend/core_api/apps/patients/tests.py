from datetime import date
from django.test import TestCase
from .models import Patient, PatientDemographics


class HospitalEndpointsAndPatientTests(TestCase):
    def test_health_endpoints(self):
        for url in ('/', '/api/health/'):
            response = self.client.get(url)
            self.assertEqual(response.status_code, 200)
            data = response.json()
            self.assertEqual(data['system'], 'OmniPulse')
            self.assertEqual(data['deployment_mode'], 'local')
            self.assertEqual(data['status'], 'ok')

    def test_app_index_endpoints(self):
        endpoints = [
            '/api/patients/',
            '/api/departments/',
            '/api/practitioners/',
            '/api/encounters/',
            '/api/pharmacies/',
            '/api/mortality/',
            '/api/access-control/',
        ]
        for url in endpoints:
            response = self.client.get(url)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json()['status'], 'active')

    def test_patient_creation_with_mrn(self):
        patient = Patient.objects.create(
            mrn='MRN-2026-0001',
            first_name='Jane',
            last_name='Doe',
            gender='F',
            date_of_birth=date(1990, 5, 14),
            blood_type='O+',
            address='123 Hospital Rd',
        )
        demographics = PatientDemographics.objects.create(
            patient=patient,
            emergency_contact_name='John Doe',
            emergency_contact_phone='+1-555-0100',
        )
        self.assertIn('MRN-2026-0001', str(patient))
        self.assertEqual(demographics.patient, patient)
