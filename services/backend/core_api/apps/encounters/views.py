from django.http import JsonResponse


def index(request):
    return JsonResponse({
        "app": "encounters",
        "status": "active",
        "service": "Hospital Clinical Encounters, Vitals & Diagnosis Registry",
    })
