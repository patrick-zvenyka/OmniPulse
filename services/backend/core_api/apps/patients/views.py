from django.http import JsonResponse


def index(request):
    return JsonResponse({
        "app": "patients",
        "status": "active",
        "service": "Hospital Patient Master Index & Demographics Registry",
    })
