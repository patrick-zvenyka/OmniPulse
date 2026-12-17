from django.db import models


class Practitioner(models.Model):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('ON_LEAVE', 'On Leave'),
        ('SUSPENDED', 'Suspended'),
        ('RETIRED', 'Retired'),
        ('INACTIVE', 'Inactive'),
    ]

    employee_id = models.CharField(max_length=50, unique=True, db_index=True, help_text="Hospital staff/employee ID")
    license_number = models.CharField(max_length=100, unique=True, db_index=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone_number = models.CharField(max_length=20, blank=True)
    primary_specialty = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['last_name', 'first_name']

    def __str__(self):
        return f"Dr./Clinician {self.first_name} {self.last_name} [{self.employee_id}]"


class ProfessionalCouncilCredential(models.Model):
    CADRE_CHOICES = [
        ('MEDICAL_DOCTOR', 'Medical Doctor'),
        ('NURSE', 'Registered Nurse'),
        ('CLINICAL_OFFICER', 'Clinical Officer'),
        ('PHARMACIST', 'Pharmacist'),
        ('LAB_TECHNICIAN', 'Laboratory Technician'),
        ('MIDWIFE', 'Midwife'),
        ('SPECIALIST', 'Medical Specialist'),
    ]

    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('SUSPENDED', 'Suspended'),
        ('EXPIRED', 'Expired'),
        ('DISCIPLINED', 'Under Disciplinary Review'),
    ]

    practitioner = models.ForeignKey(Practitioner, on_delete=models.CASCADE, related_name='council_credentials')
    council_name = models.CharField(max_length=150, help_text="e.g. Medical and Dental Council")
    registration_number = models.CharField(max_length=100)
    cadre = models.CharField(max_length=30, choices=CADRE_CHOICES)
    date_issued = models.DateField()
    expiry_date = models.DateField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')

    def __str__(self):
        return f"{self.council_name} - Reg #{self.registration_number} ({self.practitioner.last_name})"


class ClinicalRoleAssignment(models.Model):
    practitioner = models.ForeignKey(Practitioner, on_delete=models.CASCADE, related_name='role_assignments')
    department = models.ForeignKey(
        'departments.Department',
        on_delete=models.CASCADE,
        related_name='practitioner_assignments',
    )
    role_title = models.CharField(max_length=100, help_text="e.g. Chief Medical Officer, Attending Physician")
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.role_title} in {self.department.name} - {self.practitioner.last_name}"
