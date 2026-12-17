# `access_control` App — Backend Walkthrough Plan

**Location:** `backend/core_api/apps/access_control/`  
**Base URL:** `/api/access-control/`  
**Purpose:** Role-based access control (RBAC), emergency break-glass overrides, patient consent, and local audit logs.

---

## 1. Models (`models.py`)

### `Role`
- **Fields:** `name` (unique, indexed), `description`, `capabilities` (`JSONField`), `created_at`.
- **Role:** Defines hospital staff roles (e.g., Attending Physician, Triage Nurse, Pharmacist, Medical Records Officer, Auditor) and granular permission flags.

### `UserRoleMapping`
- **Fields:** `user_identifier` (indexed), `role` (FK -> `Role`, related_name `user_mappings`), `granted_by`, `granted_at`, `expires_at` (nullable), `is_active`.
- **Role:** Assigns roles to local hospital usernames or employee IDs with optional expiration.

### `BreakGlassOverride`
- **Fields:** `override_code` (unique, indexed), `practitioner` (FK -> `practitioners.Practitioner`, related_name `break_glass_overrides`), `patient` (FK -> `patients.Patient`, related_name `break_glass_events`), `encounter` (FK -> `encounters.Encounter`, nullable), `justification`, `emergency_reason`, `initiated_at`, `revoked_at` (nullable), `is_active`, `reviewed_by_auditor`.
- **Role:** Emergency acute-care access override with mandatory clinical justification and auditor review flag.

### `PatientConsent`
- **Fields:** `patient` (FK -> `patients.Patient`, related_name `consent_settings`), `consent_type` (`GENERAL_TREATMENT`, `INTERNAL_SHARING`, `RESEARCH`, `EMERGENCY_ONLY`, `RESTRICTED`), `is_granted`, `notes`, `updated_at`.
- **Role:** Tracks patient consent preferences for hospital treatment, internal sharing, and research.

### `AuditLog`
- **Fields:** `actor_id` (indexed), `actor_role`, `action` (`READ`, `CREATE`, `UPDATE`, `DELETE`, `BREAK_GLASS`, `EXPORT`), `resource_type` (indexed), `resource_id`, `patient` (FK -> `patients.Patient`, nullable, related_name `audit_logs`), `ip_address`, `user_agent`, `payload_hash`, `timestamp` (indexed).
- **Role:** Append-only local audit trail of clinical record access and mutations.

---

## 2. Serializers (`serializers.py`)

- **`RoleSerializer`** (`ModelSerializer` for `Role`): Validates `capabilities` is a JSON object (`dict`) with boolean or list permission values.
- **`UserRoleMappingSerializer`** (`ModelSerializer` for `UserRoleMapping`): Includes `role_name` (`read_only`). Validates `expires_at > now()` when provided.
- **`BreakGlassOverrideSerializer`** (`ModelSerializer` for `BreakGlassOverride`): Includes `practitioner_name` and `patient_mrn` (`read_only`). Requires non-empty `justification` and `emergency_reason`.
- **`PatientConsentSerializer`** (`ModelSerializer` for `PatientConsent`): Includes `patient_mrn` (`read_only`).
- **`AuditLogSerializer`** (`ModelSerializer` for `AuditLog`): Read-only serializer for compliance/auditor views in React.

---

## 3. Views & URLs (`views.py`, `urls.py`)

- **`RoleViewSet`** (`ModelViewSet`): `GET/POST/PATCH /api/access-control/roles/`.
- **`UserRoleMappingViewSet`** (`ModelViewSet`): `GET/POST/PATCH /api/access-control/user-roles/` (filter by `user_identifier`, `is_active`).
- **`BreakGlassOverrideViewSet`** (`ModelViewSet`):
  - `GET/POST /api/access-control/break-glass/` — Initiating an override also writes an `AuditLog` entry with `action='BREAK_GLASS'`.
  - `@action` `POST /api/access-control/break-glass/{id}/revoke/` — Sets `is_active=False` and `revoked_at=now()`.
  - `@action` `POST /api/access-control/break-glass/{id}/mark-reviewed/` — Marks `reviewed_by_auditor=True`.
- **`PatientConsentViewSet`** (`ModelViewSet`): `GET/POST/PATCH /api/access-control/consents/` (filter by `patient`).
- **`AuditLogViewSet`** (`ReadOnlyModelViewSet`): `GET /api/access-control/audit-logs/` (filter by `actor_id`, `action`, `resource_type`, `patient`, `timestamp` range).

---

## 4. Forms (`forms.py`)

- **`RoleForm`** (`ModelForm` for `Role`): Validates `capabilities` JSON structure.
- **`UserRoleMappingForm`** (`ModelForm` for `UserRoleMapping`): Validates `expires_at` is in the future when creating active mappings.
- **`BreakGlassOverrideForm`** (`ModelForm` for `BreakGlassOverride`): Enforces minimum justification length and validates `revoked_at >= initiated_at`.
- **`PatientConsentForm`** (`ModelForm` for `PatientConsent`): Prevents duplicate active consent rows for the same `(patient, consent_type)` pair.

