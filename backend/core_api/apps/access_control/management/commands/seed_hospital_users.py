from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

DEMO_USERS = [
    ('sysadmin', 'OmniPulse123!', 'System', 'Administrator', 'SYSTEM_ADMIN'),
    ('medsup', 'OmniPulse123!', 'Medical', 'Superintendent', 'MEDICAL_SUPERINTENDENT'),
    ('matron', 'OmniPulse123!', 'Chief', 'Matron', 'MATRON'),
    ('doctor', 'OmniPulse123!', 'Elena', 'Rostova', 'DOCTOR'),
    ('nurse', 'OmniPulse123!', 'Grace', 'Okafor', 'NURSE'),
    ('studentnurse', 'OmniPulse123!', 'Liam', 'Chen', 'STUDENT_NURSE'),
]


class Command(BaseCommand):
    help = 'Seed default local hospital user accounts for all 6 clinical/admin roles.'

    def handle(self, *args, **options):
        User = get_user_model()
        for username, password, first_name, last_name, role in DEMO_USERS:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    'first_name': first_name,
                    'last_name': last_name,
                    'email': f'{username}@hospital.local',
                    'role': role,
                    'is_staff': role == 'SYSTEM_ADMIN',
                },
            )
            if created:
                user.set_password(password)
                user.save()
            elif user.role != role:
                user.role = role
                user.save(update_fields=['role'])
            self.stdout.write(f"Ready: {username} ({role})")
