from django.http import JsonResponse


def index(request):
    return JsonResponse({
        "app": "departments",
        "status": "active",
        "service": "Hospital Departments, Wards & Bed Capacity Registry",
    })
