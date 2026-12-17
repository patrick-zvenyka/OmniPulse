from django.db import models


class Department(models.Model):
    TYPE_CHOICES = [
        ('CLINICAL', 'Clinical Department'),
        ('INPATIENT_WARD', 'Inpatient Ward'),
        ('EMERGENCY', 'Emergency / Trauma'),
        ('DIAGNOSTIC', 'Diagnostic / Lab / Radiology'),
        ('SURGICAL', 'Surgical / Operating Theatre'),
        ('OUTPATIENT', 'Outpatient Clinic'),
        ('ADMIN', 'Administrative / Support'),
    ]

    code = models.CharField(max_length=30, unique=True, db_index=True)
    name = models.CharField(max_length=200)
    department_type = models.CharField(max_length=30, choices=TYPE_CHOICES)
    building_wing = models.CharField(max_length=100, blank=True)
    floor = models.CharField(max_length=30, blank=True)
    bed_capacity = models.PositiveIntegerField(default=0)
    available_beds = models.PositiveIntegerField(default=0)
    extension_number = models.CharField(max_length=20, blank=True)
    contact_email = models.EmailField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} [{self.code}] ({self.get_department_type_display()})"


class WardBed(models.Model):
    STATUS_CHOICES = [
        ('AVAILABLE', 'Available'),
        ('OCCUPIED', 'Occupied'),
        ('MAINTENANCE', 'Under Maintenance'),
        ('RESERVED', 'Reserved'),
    ]

    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='beds')
    bed_number = models.CharField(max_length=30)
    room_number = models.CharField(max_length=30, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='AVAILABLE')
    current_patient = models.OneToOneField(
        'patients.Patient',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_bed',
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('department', 'bed_number')
        ordering = ['department__code', 'bed_number']

    def __str__(self):
        return f"Bed {self.bed_number} ({self.department.code}) - {self.status}"
