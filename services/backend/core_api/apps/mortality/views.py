from django.http import JsonResponse


def index(request):
    return JsonResponse({
        "app": "mortality",
        "status": "active",
        "service": "Hospital Mortality & ICD-11 Death Certification Registry",
    })
