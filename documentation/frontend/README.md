# OmniPulse Frontend Walkthrough Plans

This directory contains React frontend implementation walkthrough plans for `frontend/`, aligned with the locally hosted hospital architecture in [README.md](../../README.md) and the Django API plans in [documentation/backend/](../backend/README.md).

## Planned Frontend Stack & Structure (`frontend/`)

- **Framework:** React (Vite + TypeScript)
- **Local API Connection:** `VITE_API_BASE_URL` defaulting to `http://127.0.0.1:8000/api` (or hospital LAN host IP)
- **Directory Layout:**
  - `frontend/src/api/` — Typed API client wrappers per backend module (`patients.ts`, `departments.ts`, etc.)
  - `frontend/src/types/` — TypeScript interfaces matching backend serializer payloads
  - `frontend/src/components/` — Reusable UI components (tables, status badges, modals, vitals charts, ward bed tiles)
  - `frontend/src/pages/` — Route-level views for each hospital module
  - `frontend/src/context/` — Active clinician/user session, RBAC capabilities, and hospital metadata (`/api/health/`)

Each module plan documents:
1. **Pages & Routes** — React Router paths and primary views.
2. **Components & UI Structure** — Tables, forms, drawers, and interactive workflows.
3. **API Integration & Types** — Endpoints consumed and TypeScript payload shapes.
4. **Validation & State** — Client-side form validation, error handling, and RBAC guards.

## Module Walkthroughs

| Module | Route Prefix | Plan |
| --- | --- | --- |
| `patients` | `/patients` | [patients.md](./patients.md) |
| `departments` | `/departments` | [departments.md](./departments.md) |
| `practitioners` | `/practitioners` | [practitioners.md](./practitioners.md) |
| `encounters` | `/encounters` | [encounters.md](./encounters.md) |
| `pharmacies` | `/pharmacies` | [pharmacies.md](./pharmacies.md) |
| `mortality` | `/mortality` | [mortality.md](./mortality.md) |
| `access_control` | `/access-control` | [access_control.md](./access_control.md) |

