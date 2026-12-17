# OmniPulse Backend Walkthrough Plans

This directory contains backend implementation walkthrough plans for each Django app in `backend/core_api/apps/`, aligned with the locally hosted hospital architecture described in [README.md](../../README.md).

Each plan documents:
1. **Models** — Exact database schema currently implemented in `models.py`.
2. **Serializers** — Planned Django REST Framework (DRF) serializers to expose JSON payloads to the React frontend (`frontend`).
3. **Views & URLs** — Planned DRF ViewSets / API endpoints and routing.
4. **Forms** — Planned Django `ModelForm` classes for Django Admin customization and server-side validation.

## App Walkthroughs

| App | Base Endpoint | Plan |
| --- | --- | --- |
| `patients` | `/api/patients/` | [patients.md](./patients.md) |
| `departments` | `/api/departments/` | [departments.md](./departments.md) |
| `practitioners` | `/api/practitioners/` | [practitioners.md](./practitioners.md) |
| `encounters` | `/api/encounters/` | [encounters.md](./encounters.md) |
| `pharmacies` | `/api/pharmacies/` | [pharmacies.md](./pharmacies.md) |
| `mortality` | `/api/mortality/` | [mortality.md](./mortality.md) |
| `access_control` | `/api/access-control/` | [access_control.md](./access_control.md) |

