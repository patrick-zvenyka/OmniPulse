from django.db import models


class Pharmacy(models.Model):
    TYPE_CHOICES = [
        ('MAIN_INPATIENT', 'Main Inpatient Pharmacy'),
        ('OUTPATIENT', 'Outpatient Dispensary'),
        ('EMERGENCY', 'Emergency / Trauma Satellite'),
        ('SPECIALTY', 'Specialty Pharmacy (e.g. Oncology / Pediatric)'),
    ]

    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('SUSPENDED', 'Suspended'),
        ('CLOSED', 'Closed'),
    ]

    department = models.ForeignKey(
        'departments.Department',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='pharmacies',
    )
    unit_code = models.CharField(max_length=50, unique=True, db_index=True)
    pharmacy_name = models.CharField(max_length=200)
    pharmacy_type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='MAIN_INPATIENT')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Pharmacies'
        ordering = ['pharmacy_name']

    def __str__(self):
        return f"{self.pharmacy_name} [{self.unit_code}]"


class PharmacyInventory(models.Model):
    pharmacy = models.ForeignKey(Pharmacy, on_delete=models.CASCADE, related_name='inventory_items')
    drug_code = models.CharField(max_length=100, db_index=True)
    drug_name = models.CharField(max_length=200)
    batch_number = models.CharField(max_length=100)
    dosage_form = models.CharField(max_length=50, help_text="Tablet, Syrup, Injection, Ointment, etc.")
    quantity_on_hand = models.IntegerField(default=0)
    reorder_level = models.IntegerField(default=100)
    expiry_date = models.DateField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    last_restocked_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'Pharmacy inventory'
        ordering = ['drug_name', 'expiry_date']

    def __str__(self):
        return f"{self.drug_name} ({self.drug_code}) - Qty: {self.quantity_on_hand} @ {self.pharmacy.pharmacy_name}"


class MedicationDispensation(models.Model):
    STATUS_CHOICES = [
        ('PRESCRIBED', 'Prescribed'),
        ('DISPENSED', 'Dispensed'),
        ('PARTIALLY_DISPENSED', 'Partially Dispensed'),
        ('CANCELLED', 'Cancelled'),
    ]

    dispensation_number = models.CharField(max_length=50, unique=True, db_index=True)
    encounter = models.ForeignKey(
        'encounters.Encounter',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='dispensations',
    )
    patient = models.ForeignKey('patients.Patient', on_delete=models.CASCADE, related_name='dispensations')
    prescriber = models.ForeignKey(
        'practitioners.Practitioner',
        on_delete=models.SET_NULL,
        null=True,
        related_name='prescribed_dispensations',
    )
    pharmacy = models.ForeignKey(Pharmacy, on_delete=models.CASCADE, related_name='dispensations')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PRESCRIBED')
    dispensed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Dispensation #{self.dispensation_number} for MRN {self.patient.mrn} ({self.status})"


class DispensationItem(models.Model):
    dispensation = models.ForeignKey(MedicationDispensation, on_delete=models.CASCADE, related_name='items')
    inventory_item = models.ForeignKey(PharmacyInventory, on_delete=models.CASCADE, related_name='dispensation_items')
    quantity_dispensed = models.IntegerField()
    dosage_instructions = models.TextField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.quantity_dispensed}x {self.inventory_item.drug_name} for Disp #{self.dispensation.dispensation_number}"
