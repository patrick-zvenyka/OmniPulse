from django.http import JsonResponse


def index(request):
    return JsonResponse({
        "app": "practitioners",
        "status": "active",
        "service": "Hospital Clinical Staff & Credentials Registry",
    })
