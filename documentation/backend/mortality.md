# `mortality` App — Backend Walkthrough Plan

**Location:** `backend/core_api/apps/mortality/`  
**Base URL:** `/api/mortality/`  
**Purpose:** Hospital mortality registry and WHO ICD-11 death certification.

---

## 1. Models (`models.py`)

### `DeathRegistration`
- **Fields:** `registration_number` (unique, indexed), `patient` (OneToOne -> `patients.Patient`, related_name `death_registration`), `date_of_death`, `place_of_death_type` (`INPATIENT_WARD`, `ICU`, `EMERGENCY`, `OPERATING_THEATRE`, `BROUGHT_IN_DEAD`, `OTHER`), `department` (FK -> `departments.Department`, nullable, related_name `deaths_registered`), `certifying_practitioner` (FK -> `practitioners.Practitioner`, nullable, related_name `certified_deaths`), `registration_date`, `status` (`DRAFT`, `CERTIFIED`, `REGISTERED`, `VOIDED`).
- **Role:** Hospital death certificate header linked one-to-one with a patient.

### `CauseOfDeathSequence`
- **Fields:** `death_registration` (FK -> `DeathRegistration`, related_name `cause_sequences`), `line_type` (`IMMEDIATE_A`, `INTERMEDIATE_B`, `INTERMEDIATE_C`, `UNDERLYING_D`), `condition_description`, `icd11_code` (indexed), `interval_onset_to_death`.
- **Role:** WHO Part I causal chain from immediate cause `(a)` to underlying cause `(d)`.

### `ContributingCondition`
- **Fields:** `death_registration` (FK -> `DeathRegistration`, related_name `contributing_conditions`), `condition_description`, `icd11_code` (indexed), `interval_onset_to_death`.
- **Role:** WHO Part II significant conditions contributing to death.

---

## 2. Serializers (`serializers.py`)

- **`CauseOfDeathSequenceSerializer`** (`ModelSerializer` for `CauseOfDeathSequence`): Normalizes `icd11_code` and validates unique `line_type` per `death_registration`.
- **`ContributingConditionSerializer`** (`ModelSerializer` for `ContributingCondition`): Exposes Part II conditions.
- **`DeathRegistrationSerializer`** (`ModelSerializer` for `DeathRegistration`): Includes nested `cause_sequences` and `contributing_conditions`, plus `patient_mrn` and `certifying_practitioner_name` (`read_only`). Validates `date_of_death <= now()` and `date_of_death >= patient.date_of_birth`.

---

## 3. Views & URLs (`views.py`, `urls.py`)

- **`DeathRegistrationViewSet`** (`ModelViewSet`):
  - `GET /api/mortality/` — Filter by `status`, `place_of_death_type`, `department`, `date_of_death`.
  - `POST /api/mortality/` — Create a `DRAFT` death registration.
  - `GET/PATCH /api/mortality/{id}/` — Retrieve or update draft certificate.
  - `@action` `POST /api/mortality/{id}/certify/` — Validates that at least `IMMEDIATE_A` exists in `cause_sequences`, transitions `status` to `CERTIFIED`, and updates `Patient.status = 'DECEASED'`.
  - `@action` `GET/POST /api/mortality/{id}/causes/` — Manage WHO Part I & Part II cause entries.

---

## 4. Forms (`forms.py`)

- **`DeathRegistrationForm`** (`ModelForm` for `DeathRegistration`): Validates `date_of_death` is not in the future and requires `certifying_practitioner` when `status` is `CERTIFIED` or `REGISTERED`.
- **`CauseOfDeathSequenceForm`** (`ModelForm` for `CauseOfDeathSequence`): Validates ICD-11 code presence and non-duplicate `line_type` per registration.
- **`ContributingConditionForm`** (`ModelForm` for `ContributingCondition`): Validates `condition_description` and `icd11_code`.

