# `practitioners` App — Backend Walkthrough Plan

**Location:** `backend/core_api/apps/practitioners/`  
**Base URL:** `/api/practitioners/`  
**Purpose:** Clinical staff directory, employee IDs, professional credentials, and department assignments.

---

## 1. Models (`models.py`)

### `Practitioner`
- **Fields:** `employee_id` (unique, indexed), `license_number` (unique, indexed), `first_name`, `last_name`, `email` (unique), `phone_number`, `primary_specialty`, `status` (`ACTIVE`, `ON_LEAVE`, `SUSPENDED`, `RETIRED`, `INACTIVE`), `created_at`, `updated_at`.
- **Role:** Core hospital clinician/staff profile.

### `ProfessionalCouncilCredential`
- **Fields:** `practitioner` (FK -> `Practitioner`, related_name `council_credentials`), `council_name`, `registration_number`, `cadre` (`MEDICAL_DOCTOR`, `NURSE`, `CLINICAL_OFFICER`, `PHARMACIST`, `LAB_TECHNICIAN`, `MIDWIFE`, `SPECIALIST`), `date_issued`, `expiry_date`, `status` (`ACTIVE`, `SUSPENDED`, `EXPIRED`, `DISCIPLINED`).
- **Role:** Tracks licensing board/council credentials and renewal expiry dates.

### `ClinicalRoleAssignment`
- **Fields:** `practitioner` (FK -> `Practitioner`, related_name `role_assignments`), `department` (FK -> `departments.Department`, related_name `practitioner_assignments`), `role_title`, `start_date`, `end_date` (nullable), `is_active`.
- **Role:** Maps clinicians to hospital departments and clinical roles.

---

## 2. Serializers (`serializers.py`)

- **`ProfessionalCouncilCredentialSerializer`** (`ModelSerializer` for `ProfessionalCouncilCredential`): Validates `expiry_date > date_issued`.
- **`ClinicalRoleAssignmentSerializer`** (`ModelSerializer` for `ClinicalRoleAssignment`): Includes `department_name` and `department_code` (`read_only`). Validates `end_date >= start_date` when `end_date` is set.
- **`PractitionerListSerializer`** (`ModelSerializer` for `Practitioner`): Lightweight fields (`id`, `employee_id`, `license_number`, `first_name`, `last_name`, `primary_specialty`, `status`).
- **`PractitionerDetailSerializer`** (`ModelSerializer` for `Practitioner`): Includes nested `council_credentials` and `role_assignments` (`read_only=True`).

---

## 3. Views & URLs (`views.py`, `urls.py`)

- **`PractitionerViewSet`** (`ModelViewSet`):
  - `GET /api/practitioners/` — Search by `employee_id`, `license_number`, `first_name`, `last_name`, `primary_specialty`; filter by `status`.
  - `POST /api/practitioners/` — Register a new clinician.
  - `GET/PATCH /api/practitioners/{id}/` — View or update clinician profile.
  - `@action` `GET/POST /api/practitioners/{id}/credentials/` — List or add council credentials.
  - `@action` `GET/POST /api/practitioners/{id}/assignments/` — List or assign department roles.
- **`ClinicalRoleAssignmentViewSet`** (`ModelViewSet`):
  - `GET /api/practitioners/assignments/` — Filter active staff by `department` for React ward/clinic rosters.

---

## 4. Forms (`forms.py`)

- **`PractitionerForm`** (`ModelForm` for `Practitioner`): Normalizes `employee_id` and `license_number`, validates unique `email`.
- **`ProfessionalCouncilCredentialForm`** (`ModelForm` for `ProfessionalCouncilCredential`): Validates `expiry_date > date_issued` and flags expired credentials.
- **`ClinicalRoleAssignmentForm`** (`ModelForm` for `ClinicalRoleAssignment`): Validates `end_date >= start_date` and ensures `is_active=False` if `end_date` is in the past.

