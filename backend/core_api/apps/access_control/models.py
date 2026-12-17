from django.db import models


class Role(models.Model):
    name = models.CharField(max_length=100, unique=True, db_index=True)
    description = models.TextField(blank=True)
    capabilities = models.JSONField(default=dict, help_text="Fine-grained permissions JSON")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"Role: {self.name}"


class UserRoleMapping(models.Model):
    user_identifier = models.CharField(max_length=150, db_index=True, help_text="Hospital username or employee ID")
    role = models.ForeignKey(Role, on_delete=models.CASCADE, related_name='user_mappings')
    granted_by = models.CharField(max_length=150)
    granted_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['-granted_at']

    def __str__(self):
        return f"User '{self.user_identifier}' -> Role '{self.role.name}'"


class BreakGlassOverride(models.Model):
    override_code = models.CharField(max_length=50, unique=True, db_index=True)
    practitioner = models.ForeignKey(
        'practitioners.Practitioner',
        on_delete=models.CASCADE,
        related_name='break_glass_overrides',
    )
    patient = models.ForeignKey('patients.Patient', on_delete=models.CASCADE, related_name='break_glass_events')
    encounter = models.ForeignKey(
        'encounters.Encounter',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='break_glass_overrides',
    )
    justification = models.TextField(help_text="Clinical justification for acute care override")
    emergency_reason = models.CharField(max_length=200)
    initiated_at = models.DateTimeField(auto_now_add=True)
    revoked_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    reviewed_by_auditor = models.BooleanField(default=False)

    class Meta:
        ordering = ['-initiated_at']

    def __str__(self):
        return f"Break-Glass #{self.override_code} by Dr. {self.practitioner.last_name} for MRN {self.patient.mrn}"


class PatientConsent(models.Model):
    CONSENT_CHOICES = [
        ('GENERAL_TREATMENT', 'General Hospital Treatment & Care'),
        ('INTERNAL_SHARING', 'Intra-Hospital Department Sharing'),
        ('RESEARCH', 'Anonymized Clinical Research'),
        ('EMERGENCY_ONLY', 'Emergency Acute Care Only'),
        ('RESTRICTED', 'Restricted Chart Access'),
    ]

    patient = models.ForeignKey('patients.Patient', on_delete=models.CASCADE, related_name='consent_settings')
    consent_type = models.CharField(max_length=30, choices=CONSENT_CHOICES, default='GENERAL_TREATMENT')
    is_granted = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('patient', 'consent_type')

    def __str__(self):
        status = "GRANTED" if self.is_granted else "REVOKED"
        return f"Consent ({self.get_consent_type_display()}): {status} for MRN {self.patient.mrn}"


class AuditLog(models.Model):
    ACTION_CHOICES = [
        ('READ', 'Record Query / Read'),
        ('CREATE', 'Record Creation'),
        ('UPDATE', 'Record Modification'),
        ('DELETE', 'Record Deletion'),
        ('BREAK_GLASS', 'Emergency Break-Glass Override'),
        ('EXPORT', 'Data Export'),
    ]

    actor_id = models.CharField(max_length=150, db_index=True)
    actor_role = models.CharField(max_length=100)
    action = models.CharField(max_length=20, choices=ACTION_CHOICES, db_index=True)
    resource_type = models.CharField(max_length=100, db_index=True)
    resource_id = models.CharField(max_length=150)
    patient = models.ForeignKey(
        'patients.Patient',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='audit_logs',
    )
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    payload_hash = models.CharField(max_length=256, blank=True, help_text="SHA-256 hash of payload")
    timestamp = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"AuditLog [{self.timestamp}] {self.actor_id} performed {self.action} on {self.resource_type}:{self.resource_id}"
