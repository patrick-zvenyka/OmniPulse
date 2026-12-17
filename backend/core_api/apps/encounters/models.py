from django.db import models


class Encounter(models.Model):
    TYPE_CHOICES = [
        ('OUTPATIENT', 'Outpatient Visit'),
        ('INPATIENT', 'Inpatient Admission'),
        ('EMERGENCY', 'Emergency / Triage'),
        ('SURGICAL', 'Surgical Procedure'),
        ('FOLLOW_UP', 'Follow-Up Consultation'),
    ]

    STATUS_CHOICES = [
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    ]

    encounter_number = models.CharField(max_length=50, unique=True, db_index=True)
    encounter_type = models.CharField(max_length=30, choices=TYPE_CHOICES)
    patient = models.ForeignKey('patients.Patient', on_delete=models.CASCADE, related_name='encounters')
    practitioner = models.ForeignKey(
        'practitioners.Practitioner',
        on_delete=models.SET_NULL,
        null=True,
        related_name='attending_encounters',
    )
    department = models.ForeignKey(
        'departments.Department',
        on_delete=models.CASCADE,
        related_name='department_encounters',
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='IN_PROGRESS')
    chief_complaint = models.TextField()
    checked_in_at = models.DateTimeField()
    discharged_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-checked_in_at']

    def __str__(self):
        return f"Encounter #{self.encounter_number} ({self.get_encounter_type_display()}) - MRN {self.patient.mrn}"


class VitalSign(models.Model):
    encounter = models.ForeignKey(Encounter, on_delete=models.CASCADE, related_name='vital_signs')
    temperature_celsius = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    systolic_bp = models.IntegerField(null=True, blank=True, help_text="mmHg")
    diastolic_bp = models.IntegerField(null=True, blank=True, help_text="mmHg")
    heart_rate_bpm = models.IntegerField(null=True, blank=True, help_text="BPM")
    respiratory_rate_bpm = models.IntegerField(null=True, blank=True)
    oxygen_saturation_pct = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    height_cm = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    weight_kg = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-recorded_at']

    def __str__(self):
        return f"Vitals for Encounter #{self.encounter.encounter_number} at {self.recorded_at}"


class DiagnosisICD11(models.Model):
    DIAGNOSIS_TYPE_CHOICES = [
        ('PRELIMINARY', 'Preliminary Diagnosis'),
        ('PRIMARY', 'Primary Diagnosis'),
        ('SECONDARY', 'Secondary / Comorbidity'),
        ('DIFFERENTIAL', 'Differential Diagnosis'),
    ]

    encounter = models.ForeignKey(Encounter, on_delete=models.CASCADE, related_name='diagnoses')
    icd11_code = models.CharField(max_length=50, db_index=True)
    description = models.TextField()
    diagnosis_type = models.CharField(max_length=20, choices=DIAGNOSIS_TYPE_CHOICES, default='PRIMARY')
    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'ICD-11 Diagnosis'
        verbose_name_plural = 'ICD-11 Diagnoses'
        ordering = ['-recorded_at']

    def __str__(self):
        return f"ICD-11: {self.icd11_code} ({self.get_diagnosis_type_display()}) - Enc #{self.encounter.encounter_number}"


class Referral(models.Model):
    PRIORITY_CHOICES = [
        ('ROUTINE', 'Routine'),
        ('URGENT', 'Urgent'),
        ('EMERGENCY', 'Emergency'),
    ]

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('ACCEPTED', 'Accepted'),
        ('COMPLETED', 'Completed'),
        ('REJECTED', 'Rejected'),
    ]

    referral_number = models.CharField(max_length=50, unique=True, db_index=True)
    encounter = models.ForeignKey(Encounter, on_delete=models.CASCADE, related_name='referrals_initiated')
    referring_practitioner = models.ForeignKey(
        'practitioners.Practitioner',
        on_delete=models.SET_NULL,
        null=True,
        related_name='referrals_sent',
    )
    target_department = models.ForeignKey(
        'departments.Department',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='referrals_received',
        help_text="Internal hospital department for intra-hospital referrals",
    )
    external_facility_name = models.CharField(
        max_length=200,
        blank=True,
        help_text="External hospital/clinic name if transferring outside this hospital",
    )
    target_specialty = models.CharField(max_length=100)
    reason = models.TextField()
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='ROUTINE')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        target = self.target_department.name if self.target_department else (self.external_facility_name or "Unspecified")
        return f"Referral #{self.referral_number} to {target} ({self.priority})"
