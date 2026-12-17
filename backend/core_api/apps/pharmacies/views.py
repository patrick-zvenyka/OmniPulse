from django.db import models, transaction
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Pharmacy, PharmacyInventory, MedicationDispensation
from .serializers import (
    PharmacySerializer,
    PharmacyInventorySerializer,
    MedicationDispensationSerializer,
)


class PharmacyViewSet(viewsets.ModelViewSet):
    queryset = Pharmacy.objects.select_related('department').all()
    serializer_class = PharmacySerializer
    search_fields = ['unit_code', 'pharmacy_name']


class PharmacyInventoryViewSet(viewsets.ModelViewSet):
    queryset = PharmacyInventory.objects.select_related('pharmacy').all()
    serializer_class = PharmacyInventorySerializer
    search_fields = ['drug_code', 'drug_name', 'batch_number']

    def get_queryset(self):
        queryset = super().get_queryset()
        pharmacy_id = self.request.query_params.get('pharmacy')
        low_stock = self.request.query_params.get('low_stock')
        if pharmacy_id:
            queryset = queryset.filter(pharmacy_id=pharmacy_id)
        if low_stock and low_stock.lower() == 'true':
            queryset = queryset.filter(quantity_on_hand__lte=models.F('reorder_level'))
        return queryset


class MedicationDispensationViewSet(viewsets.ModelViewSet):
    queryset = MedicationDispensation.objects.select_related(
        'patient', 'prescriber', 'pharmacy', 'encounter'
    ).prefetch_related('items__inventory_item').all()
    serializer_class = MedicationDispensationSerializer
    search_fields = ['dispensation_number', 'patient__mrn']

    def get_queryset(self):
        queryset = super().get_queryset()
        for param, field in (
            ('patient', 'patient_id'),
            ('pharmacy', 'pharmacy_id'),
            ('status', 'status'),
        ):
            val = self.request.query_params.get(param)
            if val:
                queryset = queryset.filter(**{field: val})
        return queryset

    @action(detail=True, methods=['post'], url_path='dispense')
    def dispense(self, request, pk=None):
        with transaction.atomic():
            dispensation = MedicationDispensation.objects.select_for_update().get(pk=pk)
            if dispensation.status in ('DISPENSED', 'CANCELLED'):
                return Response(
                    {'detail': f'Cannot dispense order in {dispensation.status} status.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            items = list(dispensation.items.select_related('inventory_item').all())
            for item in items:
                inv = PharmacyInventory.objects.select_for_update().get(pk=item.inventory_item_id)
                if item.quantity_dispensed > inv.quantity_on_hand:
                    return Response(
                        {'detail': f'Insufficient stock for {inv.drug_name}.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
                inv.quantity_on_hand -= item.quantity_dispensed
                inv.save(update_fields=['quantity_on_hand', 'last_restocked_at'])

            dispensation.status = 'DISPENSED'
            dispensation.dispensed_at = timezone.now()
            dispensation.save(update_fields=['status', 'dispensed_at'])

        return Response(MedicationDispensationSerializer(dispensation).data)
