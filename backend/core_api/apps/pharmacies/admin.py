from django.contrib import admin
from .forms import PharmacyInventoryForm, MedicationDispensationForm, DispensationItemForm
from .models import Pharmacy, PharmacyInventory, MedicationDispensation, DispensationItem


@admin.register(Pharmacy)
class PharmacyAdmin(admin.ModelAdmin):
    list_display = ('pharmacy_name', 'unit_code', 'department', 'pharmacy_type', 'status', 'created_at')
    search_fields = ('pharmacy_name', 'unit_code', 'department__name')
    list_filter = ('pharmacy_type', 'status')


@admin.register(PharmacyInventory)
class PharmacyInventoryAdmin(admin.ModelAdmin):
    form = PharmacyInventoryForm
    list_display = ('drug_name', 'drug_code', 'pharmacy', 'quantity_on_hand', 'reorder_level', 'expiry_date', 'unit_price')
    search_fields = ('drug_name', 'drug_code', 'batch_number', 'pharmacy__pharmacy_name')
    list_filter = ('dosage_form', 'expiry_date')


@admin.register(MedicationDispensation)
class MedicationDispensationAdmin(admin.ModelAdmin):
    form = MedicationDispensationForm
    list_display = ('dispensation_number', 'patient', 'prescriber', 'pharmacy', 'status', 'created_at', 'dispensed_at')
    search_fields = ('dispensation_number', 'patient__mrn', 'prescriber__last_name', 'pharmacy__pharmacy_name')
    list_filter = ('status',)


@admin.register(DispensationItem)
class DispensationItemAdmin(admin.ModelAdmin):
    form = DispensationItemForm
    list_display = ('dispensation', 'inventory_item', 'quantity_dispensed', 'unit_price', 'total_price')
    search_fields = ('dispensation__dispensation_number', 'inventory_item__drug_name')
