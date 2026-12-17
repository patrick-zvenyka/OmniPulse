from django.utils import timezone
from rest_framework import serializers
from .models import Pharmacy, PharmacyInventory, MedicationDispensation, DispensationItem


class PharmacySerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)

    class Meta:
        model = Pharmacy
        fields = [
            'id',
            'department',
            'department_name',
            'unit_code',
            'pharmacy_name',
            'pharmacy_type',
            'status',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class PharmacyInventorySerializer(serializers.ModelSerializer):
    is_low_stock = serializers.SerializerMethodField()
    is_expired = serializers.SerializerMethodField()

    class Meta:
        model = PharmacyInventory
        fields = [
            'id',
            'pharmacy',
            'drug_code',
            'drug_name',
            'batch_number',
            'dosage_form',
            'quantity_on_hand',
            'reorder_level',
            'expiry_date',
            'unit_price',
            'is_low_stock',
            'is_expired',
            'last_restocked_at',
        ]
        read_only_fields = ['id', 'last_restocked_at']

    def get_is_low_stock(self, obj):
        return obj.quantity_on_hand <= obj.reorder_level

    def get_is_expired(self, obj):
        return obj.expiry_date < timezone.localdate()

    def validate_quantity_on_hand(self, value):
        if value < 0:
            raise serializers.ValidationError("Quantity on hand cannot be negative.")
        return value

    def validate_unit_price(self, value):
        if value < 0:
            raise serializers.ValidationError("Unit price cannot be negative.")
        return value


class DispensationItemSerializer(serializers.ModelSerializer):
    drug_name = serializers.CharField(source='inventory_item.drug_name', read_only=True)
    drug_code = serializers.CharField(source='inventory_item.drug_code', read_only=True)

    class Meta:
        model = DispensationItem
        fields = [
            'id',
            'dispensation',
            'inventory_item',
            'drug_name',
            'drug_code',
            'quantity_dispensed',
            'dosage_instructions',
            'unit_price',
            'total_price',
        ]
        read_only_fields = ['id', 'dispensation', 'unit_price', 'total_price']

    def validate(self, attrs):
        qty = attrs.get('quantity_dispensed', 0)
        item = attrs.get('inventory_item')
        if qty <= 0:
            raise serializers.ValidationError("Quantity dispensed must be positive.")
        if item and qty > item.quantity_on_hand:
            raise serializers.ValidationError("Requested quantity exceeds available stock.")
        return attrs


class MedicationDispensationSerializer(serializers.ModelSerializer):
    items = DispensationItemSerializer(many=True, required=False)
    patient_mrn = serializers.CharField(source='patient.mrn', read_only=True)
    prescriber_name = serializers.SerializerMethodField()

    class Meta:
        model = MedicationDispensation
        fields = [
            'id',
            'dispensation_number',
            'encounter',
            'patient',
            'patient_mrn',
            'prescriber',
            'prescriber_name',
            'pharmacy',
            'status',
            'dispensed_at',
            'items',
            'created_at',
        ]
        read_only_fields = ['id', 'dispensed_at', 'created_at']

    def get_prescriber_name(self, obj):
        if obj.prescriber:
            return f"{obj.prescriber.first_name} {obj.prescriber.last_name}"
        return None

    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        dispensation = MedicationDispensation.objects.create(**validated_data)
        for item_data in items_data:
            inv = item_data['inventory_item']
            qty = item_data['quantity_dispensed']
            DispensationItem.objects.create(
                dispensation=dispensation,
                inventory_item=inv,
                quantity_dispensed=qty,
                dosage_instructions=item_data['dosage_instructions'],
                unit_price=inv.unit_price,
                total_price=inv.unit_price * qty,
            )
        return dispensation

