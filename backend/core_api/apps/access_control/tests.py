from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase


class RoleAuthAndDashboardTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.roles = [
            ('sysadmin', 'SYSTEM_ADMIN', 'system-admin'),
            ('medsup', 'MEDICAL_SUPERINTENDENT', 'medical-superintendent'),
            ('matron', 'MATRON', 'matron'),
            ('doctor', 'DOCTOR', 'doctor'),
            ('nurse', 'NURSE', 'nurse'),
            ('studentnurse', 'STUDENT_NURSE', 'student-nurse'),
        ]
        for username, role, _ in self.roles:
            User.objects.create_user(
                username=username,
                password='Password123!',
                first_name=username.title(),
                last_name='Staff',
                role=role,
            )

    def test_each_role_can_login_and_fetch_own_dashboard(self):
        for username, role, slug in self.roles:
            self.client.credentials()
            login_res = self.client.post(f'/api/auth/{slug}/login/', {
                'username': username,
                'password': 'Password123!',
            }, format='json')
            self.assertEqual(login_res.status_code, 200)
            self.assertEqual(login_res.data['user']['role'], role)
            token = login_res.data['token']

            self.client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
            dash_res = self.client.get(f'/api/auth/{slug}/dashboard/')
            self.assertEqual(dash_res.status_code, 200)
            self.assertEqual(dash_res.data['role'], role)

            me_res = self.client.get('/api/auth/me/')
            self.assertEqual(me_res.status_code, 200)
            self.assertEqual(me_res.data['role_slug'], slug)

    def test_cross_role_login_and_dashboard_are_forbidden(self):
        bad_login = self.client.post('/api/auth/doctor/login/', {
            'username': 'nurse',
            'password': 'Password123!',
        }, format='json')
        self.assertEqual(bad_login.status_code, 403)

        doc_login = self.client.post('/api/auth/doctor/login/', {
            'username': 'doctor',
            'password': 'Password123!',
        }, format='json')
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {doc_login.data['token']}")
        bad_dash = self.client.get('/api/auth/matron/dashboard/')
        self.assertEqual(bad_dash.status_code, 403)
