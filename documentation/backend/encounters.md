# `encounters` App — Backend Walkthrough Plan

**Location:** `backend/core_api/apps/encounters/`  
**Base URL:** `/api/encounters/`  
**Purpose:** Outpatient, inpatient, emergency, and surgical encounters, vital signs, ICD-11 diagnoses, and referrals.

---

## 1. Models (`models.py`)

### `Encounter`
- **Fields:** `encounter_number` (unique, indexed), `encounter_type` (`OUTPATIENT`, `INPATIENT`, `EMERGENCY`, `SURGICAL`, `FOLLOW_UP`), `patient` (FK -> `patients.Patient`, related_name `encounters`), `practitioner` (FK -> `practitioners.Practitioner`, nullable, related_name `attending_encounters`), `department` (FK -> `departments.Department`, related_name `department_encounters`), `status` (`IN_PROGRESS`, `COMPLETED`, `CANCELLED`), `chief_complaint`, `checked_in_at`, `discharged_at` (nullable), `created_at`, `updated_at`.
- **Role:** Central clinical visit/admission record tying patient, clinician, and department together.

### `VitalSign`
- **Fields:** `encounter` (FK -> `Encounter`, related_name `vital_signs`), `temperature_celsius`, `systolic_bp`, `diastolic_bp`, `heart_rate_bpm`, `respiratory_rate_bpm`, `oxygen_saturation_pct`, `height_cm`, `weight_kg`, `recorded_at`.
- **Role:** Time-series triage and inpatient vital sign observations.

### `DiagnosisICD11`
- **Fields:** `encounter` (FK -> `Encounter`, related_name `diagnoses`), `icd11_code` (indexed), `description`, `diagnosis_type` (`PRELIMINARY`, `PRIMARY`, `SECONDARY`, `DIFFERENTIAL`), `recorded_at`.
- **Role:** Structured ICD-11 clinical diagnoses recorded during an encounter.

### `Referral`
- **Fields:** `referral_number` (unique, indexed), `encounter` (FK -> `Encounter`, related_name `referrals_initiated`), `referring_practitioner` (FK -> `practitioners.Practitioner`, nullable), `target_department` (FK -> `departments.Department`, nullable, related_name `referrals_received`), `external_facility_name`, `target_specialty`, `reason`, `priority` (`ROUTINE`, `URGENT`, `EMERGENCY`), `status` (`PENDING`, `ACCEPTED`, `COMPLETED`, `REJECTED`), `created_at`.
- **Role:** Intra-hospital department referrals or external facility transfers.

---

## 2. Serializers (`serializers.py`)

- **`VitalSignSerializer`** (`ModelSerializer` for `VitalSign`): Validates physiological bounds (e.g., `oxygen_saturation_pct` between 0 and 100, `systolic_bp > diastolic_bp` when both provided).
- **`DiagnosisICD11Serializer`** (`ModelSerializer` for `DiagnosisICD11`): Normalizes `icd11_code` uppercase/trimmed.
- **`ReferralSerializer`** (`ModelSerializer` for `Referral`): Includes `target_department_name` (`read_only`). Validates that at least one of `target_department` or `external_facility_name` is provided.
- **`EncounterListSerializer`** (`ModelSerializer` for `Encounter`): Includes `patient_mrn`, `patient_name`, `practitioner_name`, `department_name` (`read_only`) for React triage/ward queues.
- **`EncounterDetailSerializer`** (`ModelSerializer` for `Encounter`): Includes nested `vital_signs`, `diagnoses`, and `referrals_initiated` (`read_only=True`). Validates `discharged_at >= checked_in_at` when set.

---

## 3. Views & URLs (`views.py`, `urls.py`)

- **`EncounterViewSet`** (`ModelViewSet`):
  - `GET /api/encounters/` — Filter by `encounter_type`, `status`, `department`, `patient`, `practitioner`.
  - `POST /api/encounters/` — Check in / admit patient.
  - `GET/PATCH /api/encounters/{id}/` — View encounter chart or update status/discharge time.
  - `@action` `GET/POST /api/encounters/{id}/vitals/` — Record or list vital signs.
  - `@action` `GET/POST /api/encounters/{id}/diagnoses/` — Add or list ICD-11 diagnoses.
  - `@action` `GET/POST /api/encounters/{id}/referrals/` — Initiate or list referrals.
- **`ReferralViewSet`** (`ModelViewSet`):
  - `GET/PATCH /api/encounters/referrals/` — Department referral inbox (filter by `target_department`, `priority`, `status`).

---

## 4. Forms (`forms.py`)

- **`EncounterForm`** (`ModelForm` for `Encounter`): Validates `discharged_at >= checked_in_at` and requires `discharged_at` when `status == 'COMPLETED'`.
- **`VitalSignForm`** (`ModelForm` for `VitalSign`): Validates clinical ranges for vitals (`temperature_celsius`, `systolic_bp`, `diastolic_bp`, `oxygen_saturation_pct`).
- **`DiagnosisICD11Form`** (`ModelForm` for `DiagnosisICD11`): Validates non-empty `icd11_code` and `description`.
- **`ReferralForm`** (`ModelForm` for `Referral`): Requires either `target_department` or `external_facility_name`.

