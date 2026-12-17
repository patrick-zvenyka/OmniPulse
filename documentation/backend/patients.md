# `patients` App — Backend Walkthrough Plan

**Location:** `backend/core_api/apps/patients/`  
**Base URL:** `/api/patients/`  
**Purpose:** Hospital Patient Master Index (MRN), birth records, demographics, and local biometric templates.

---

## 1. Models (`models.py`)

### `Patient`
- **Fields:** `mrn` (unique, indexed), `national_id` (unique, nullable, indexed), `first_name`, `last_name`, `middle_name`, `gender` (`M`/`F`/`O`), `date_of_birth`, `blood_type` (`A+`..`O-`, `UNKNOWN`), `address`, `phone_number`, `email`, `biometric_hash`, `status` (`ACTIVE`, `ADMITTED`, `DISCHARGED`, `DECEASED`, `INACTIVE`), `created_at`, `updated_at`.
- **Role:** Primary patient record keyed by Medical Record Number (`mrn`).

### `BirthRecord`
- **Fields:** `record_number` (unique, indexed), `child_first_name`, `child_last_name`, `gender`, `date_of_birth`, `mother` (FK -> `Patient`), `father` (FK -> `Patient`), `delivery_ward`, `attending_clinician`, `status` (`PENDING`, `REGISTERED`, `REJECTED`), `created_at`.
- **Role:** Records newborns delivered in the hospital maternity ward.

### `PatientDemographics`
- **Fields:** `patient` (OneToOne -> `Patient`, related_name `demographics`), `primary_language`, `marital_status`, `occupation`, `insurance_provider`, `insurance_policy_number`, `emergency_contact_name`, `emergency_contact_relationship`, `emergency_contact_phone`.
- **Role:** Extended demographic, insurance, and next-of-kin details.

### `BiometricData`
- **Fields:** `patient` (FK -> `Patient`, related_name `biometrics`), `biometric_type` (`FINGERPRINT`, `IRIS`, `FACE`), `template_hash`, `quality_score`, `captured_at`.
- **Role:** Local-only biometric template hashes for patient verification at check-in.

---

## 2. Serializers (`serializers.py`)

- **`PatientDemographicsSerializer`** (`ModelSerializer` for `PatientDemographics`): Exposes insurance and emergency contact fields; excludes `patient` when nested.
- **`BiometricDataSerializer`** (`ModelSerializer` for `BiometricData`): Read/create serializer; marks `captured_at` as `read_only`.
- **`PatientListSerializer`** (`ModelSerializer` for `Patient`): Lightweight fields (`id`, `mrn`, `first_name`, `last_name`, `gender`, `date_of_birth`, `blood_type`, `status`) for React search tables.
- **`PatientDetailSerializer`** (`ModelSerializer` for `Patient`): Includes nested `demographics` (`PatientDemographicsSerializer`) and `biometrics` (`BiometricDataSerializer`, `many=True`, `read_only=True`). Validates `mrn` format and ensures `date_of_birth` is not in the future.
- **`BirthRecordSerializer`** (`ModelSerializer` for `BirthRecord`): Includes read-only mother/father MRN display fields and validates that `mother` and `father` (when both provided) are distinct patients.

---

## 3. Views & URLs (`views.py`, `urls.py`)

- **`PatientViewSet`** (`ModelViewSet`):
  - `GET /api/patients/` — Paginated list with search (`mrn`, `first_name`, `last_name`, `phone_number`) and filtering (`status`, `gender`, `blood_type`).
  - `POST /api/patients/` — Register a new patient (auto-generate `mrn` if omitted).
  - `GET /api/patients/{id}/` — Full patient profile with demographics.
  - `PATCH /api/patients/{id}/` — Update contact info or admission `status`.
  - `@action` `GET/PUT /api/patients/{id}/demographics/` — Read or upsert `PatientDemographics`.
  - `@action` `POST /api/patients/{id}/biometrics/` — Enroll a local biometric template hash.
- **`BirthRecordViewSet`** (`ModelViewSet`):
  - `GET/POST /api/patients/births/` and `GET/PATCH /api/patients/births/{id}/`.

---

## 4. Forms (`forms.py`)

- **`PatientForm`** (`ModelForm` for `Patient`): Validates `date_of_birth <= today`, normalizes `mrn` uppercase, and enforces `phone_number` or `email` when `status == 'ACTIVE'`.
- **`PatientDemographicsForm`** (`ModelForm` for `PatientDemographics`): Validates emergency contact phone format when `emergency_contact_name` is provided.
- **`BirthRecordForm`** (`ModelForm` for `BirthRecord`): Validates `date_of_birth` is not in the future and `mother != father`.

