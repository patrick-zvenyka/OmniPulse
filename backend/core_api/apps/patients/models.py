from django.db import models


class Patient(models.Model):
    GENDER_CHOICES = [
        ('M', 'Male'),
        ('F', 'Female'),
        ('O', 'Other'),
    ]

    BLOOD_TYPE_CHOICES = [
        ('A+', 'A+'),
        ('A-', 'A-'),
        ('B+', 'B+'),
        ('B-', 'B-'),
        ('AB+', 'AB+'),
        ('AB-', 'AB-'),
        ('O+', 'O+'),
        ('O-', 'O-'),
        ('UNKNOWN', 'Unknown'),
    ]

    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('ADMITTED', 'Admitted'),
        ('DISCHARGED', 'Discharged'),
        ('DECEASED', 'Deceased'),
        ('INACTIVE', 'Inactive'),
    ]

    mrn = models.CharField(
        max_length=50,
        unique=True,
        db_index=True,
        help_text="Hospital Medical Record Number",
    )
    national_id = models.CharField(max_length=50, unique=True, null=True, blank=True, db_index=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    middle_name = models.CharField(max_length=100, blank=True)
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES)
    date_of_birth = models.DateField()
    blood_type = models.CharField(max_length=10, choices=BLOOD_TYPE_CHOICES, default='UNKNOWN')
    address = models.TextField()
    phone_number = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    biometric_hash = models.CharField(max_length=256, blank=True, help_text="SHA-256 hash of local biometric template")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.first_name} {self.last_name} (MRN: {self.mrn})"


class BirthRecord(models.Model):
    STATUS_CHOICES = [
        ('PENDING', 'Pending Verification'),
        ('REGISTERED', 'Registered'),
        ('REJECTED', 'Rejected'),
    ]

    record_number = models.CharField(max_length=50, unique=True, db_index=True)
    child_first_name = models.CharField(max_length=100)
    child_last_name = models.CharField(max_length=100)
    gender = models.CharField(max_length=1, choices=Patient.GENDER_CHOICES)
    date_of_birth = models.DateTimeField()
    mother = models.ForeignKey(Patient, on_delete=models.SET_NULL, null=True, blank=True, related_name='mother_births')
    father = models.ForeignKey(Patient, on_delete=models.SET_NULL, null=True, blank=True, related_name='father_births')
    delivery_ward = models.CharField(max_length=100, help_text="Hospital maternity ward or unit where birth occurred")
    attending_clinician = models.CharField(max_length=150)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Birth Record #{self.record_number} - {self.child_first_name} {self.child_last_name}"


class PatientDemographics(models.Model):
    MARITAL_STATUS_CHOICES = [
        ('SINGLE', 'Single'),
        ('MARRIED', 'Married'),
        ('DIVORCED', 'Divorced'),
        ('WIDOWED', 'Widowed'),
    ]

    patient = models.OneToOneField(Patient, on_delete=models.CASCADE, related_name='demographics')
    primary_language = models.CharField(max_length=50, blank=True)
    marital_status = models.CharField(max_length=20, choices=MARITAL_STATUS_CHOICES, default='SINGLE')
    occupation = models.CharField(max_length=100, blank=True)
    insurance_provider = models.CharField(max_length=150, blank=True)
    insurance_policy_number = models.CharField(max_length=100, blank=True)
    emergency_contact_name = models.CharField(max_length=150, blank=True)
    emergency_contact_relationship = models.CharField(max_length=50, blank=True)
    emergency_contact_phone = models.CharField(max_length=20, blank=True)

    class Meta:
        verbose_name_plural = 'Patient demographics'

    def __str__(self):
        return f"Demographics for MRN {self.patient.mrn}"


class BiometricData(models.Model):
    TYPE_CHOICES = [
        ('FINGERPRINT', 'Fingerprint'),
        ('IRIS', 'Iris Scan'),
        ('FACE', 'Facial Recognition'),
    ]

    patient = models.ForeignKey(Patient, on_delete=models.CASCADE, related_name='biometrics')
    biometric_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    template_hash = models.CharField(max_length=256)
    quality_score = models.FloatField(default=1.0)
    captured_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Biometric data'

    def __str__(self):
        return f"{self.biometric_type} Biometric for MRN {self.patient.mrn}"
