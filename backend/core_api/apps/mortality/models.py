from django.db import models


class DeathRegistration(models.Model):
    PLACE_CHOICES = [
        ('INPATIENT_WARD', 'Inpatient Ward'),
        ('ICU', 'Intensive Care Unit'),
        ('EMERGENCY', 'Emergency / Trauma'),
        ('OPERATING_THEATRE', 'Operating Theatre'),
        ('BROUGHT_IN_DEAD', 'Brought In Dead (BID)'),
        ('OTHER', 'Other Hospital Area'),
    ]

    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('CERTIFIED', 'Certified'),
        ('REGISTERED', 'Registered'),
        ('VOIDED', 'Voided'),
    ]

    registration_number = models.CharField(max_length=50, unique=True, db_index=True)
    patient = models.OneToOneField('patients.Patient', on_delete=models.CASCADE, related_name='death_registration')
    date_of_death = models.DateTimeField()
    place_of_death_type = models.CharField(max_length=25, choices=PLACE_CHOICES)
    department = models.ForeignKey(
        'departments.Department',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='deaths_registered',
    )
    certifying_practitioner = models.ForeignKey(
        'practitioners.Practitioner',
        on_delete=models.SET_NULL,
        null=True,
        related_name='certified_deaths',
    )
    registration_date = models.DateField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')

    class Meta:
        ordering = ['-date_of_death']

    def __str__(self):
        return f"Death Registration #{self.registration_number} - MRN: {self.patient.mrn}"


class CauseOfDeathSequence(models.Model):
    LINE_CHOICES = [
        ('IMMEDIATE_A', 'Line (a) Immediate Cause of Death'),
        ('INTERMEDIATE_B', 'Line (b) Due to / Consequence of'),
        ('INTERMEDIATE_C', 'Line (c) Due to / Consequence of'),
        ('UNDERLYING_D', 'Line (d) Underlying Cause of Death'),
    ]

    death_registration = models.ForeignKey(DeathRegistration, on_delete=models.CASCADE, related_name='cause_sequences')
    line_type = models.CharField(max_length=20, choices=LINE_CHOICES, help_text="WHO Part I cause sequence line")
    condition_description = models.TextField()
    icd11_code = models.CharField(max_length=50, db_index=True)
    interval_onset_to_death = models.CharField(max_length=100, help_text="Interval from onset to death")

    class Meta:
        unique_together = ('death_registration', 'line_type')

    def __str__(self):
        return f"WHO Part I {self.get_line_type_display()} [{self.icd11_code}]"


class ContributingCondition(models.Model):
    death_registration = models.ForeignKey(DeathRegistration, on_delete=models.CASCADE, related_name='contributing_conditions')
    condition_description = models.TextField(help_text="WHO Part II significant contributing conditions")
    icd11_code = models.CharField(max_length=50, db_index=True)
    interval_onset_to_death = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"WHO Part II Contributing Condition [{self.icd11_code}]"
