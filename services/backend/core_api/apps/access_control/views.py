from django.http import JsonResponse


def index(request):
    return JsonResponse({
        "app": "access_control",
        "status": "active",
        "service": "Hospital RBAC, Break-Glass Overrides, Patient Consent & Local Audit Logs",
    })
