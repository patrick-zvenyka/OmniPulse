from django.http import JsonResponse


def index(request):
    return JsonResponse({
        "app": "pharmacies",
        "status": "active",
        "service": "Hospital Pharmacy Inventory & Medication Dispensation Registry",
    })
