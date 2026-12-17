from django import forms
from django.utils import timezone
from .models import PharmacyInventory, MedicationDispensation, DispensationItem


class PharmacyInventoryForm(forms.ModelForm):
    class Meta:
        model = PharmacyInventory
        fields = [
            'pharmacy',
            'drug_code',
            'drug_name',
            'batch_number',
            'dosage_form',
            'quantity_on_hand',
            'reorder_level',
            'expiry_date',
            'unit_price',
        ]

    def clean_quantity_on_hand(self):
        qty = self.cleaned_data['quantity_on_hand']
        if qty < 0:
            raise forms.ValidationError("Quantity on hand cannot be negative.")
        return qty

    def clean_reorder_level(self):
        level = self.cleaned_data['reorder_level']
        if level < 0:
            raise forms.ValidationError("Reorder level cannot be negative.")
        return level

    def clean_expiry_date(self):
        expiry = self.cleaned_data['expiry_date']
        if not self.instance.pk and expiry <= timezone.localdate():
            raise forms.ValidationError("New stock intake must have a future expiry date.")
        return expiry


class MedicationDispensationForm(forms.ModelForm):
    class Meta:
        model = MedicationDispensation
        fields = ['dispensation_number', 'encounter', 'patient', 'prescriber', 'pharmacy', 'status']

    def clean_pharmacy(self):
        pharmacy = self.cleaned_data['pharmacy']
        if pharmacy.status != 'ACTIVE':
            raise forms.ValidationError("Selected pharmacy unit is not active.")
        return pharmacy


class DispensationItemForm(forms.ModelForm):
    class Meta:
        model = DispensationItem
        fields = ['dispensation', 'inventory_item', 'quantity_dispensed', 'dosage_instructions', 'unit_price', 'total_price']

    def clean(self):
        cleaned_data = super().clean()
        inv = cleaned_data.get('inventory_item')
        qty = cleaned_data.get('quantity_dispensed')
        if inv and inv.expiry_date < timezone.localdate():
            raise forms.ValidationError("Cannot dispense from an expired inventory batch.")
        if inv and qty is not None:
            if qty <= 0:
                raise forms.ValidationError("Quantity dispensed must be greater than zero.")
            if qty > inv.quantity_on_hand:
                raise forms.ValidationError("Quantity dispensed exceeds available stock.")
        return cleaned_data

