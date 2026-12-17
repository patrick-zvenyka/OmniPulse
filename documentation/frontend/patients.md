# `patients` Module — Frontend Walkthrough Plan

**Location:** `frontend/src/` (`pages/patients/`, `api/patients.ts`, `types/patients.ts`)  
**Route Prefix:** `/patients`  
**Backend API:** `/api/patients/` ([backend plan](../backend/patients.md))

---

## 1. Pages & Routes

- **`/patients`** (`PatientDirectoryPage.tsx`) — Searchable Patient Master Index table with MRN lookup, status filter (`ACTIVE`, `ADMITTED`, `DISCHARGED`, `DECEASED`, `INACTIVE`), and quick "Register Patient" button.
- **`/patients/new`** (`PatientRegisterPage.tsx`) — Multi-section intake form for `Patient` + `PatientDemographics`.
- **`/patients/:id`** (`PatientProfilePage.tsx`) — Tabbed patient chart header (MRN, blood type, status badge) with tabs for Overview/Demographics, Encounters, Prescriptions, Biometrics, and Consent.
- **`/patients/births`** (`BirthRecordsPage.tsx`) — Maternity ward birth log and new `BirthRecord` registration modal.

---

## 2. Components & UI Structure

- **`PatientSearchBar`**: Debounced search input querying `mrn`, `first_name`, `last_name`, and `phone_number`.
- **`PatientTable`**: Displays `mrn`, full name, `gender`, `date_of_birth`, `blood_type`, and color-coded `status` badge.
- **`PatientForm`**: Controlled form covering core identity fields and optional `PatientDemographics` (insurance provider/policy, emergency contact name/relationship/phone).
- **`BiometricStatusCard`**: Shows enrolled `BiometricData` types (`FINGERPRINT`, `IRIS`, `FACE`), quality score, and local capture timestamp.
- **`BirthRecordModal`**: Form for `record_number`, child name/gender/DOB, `delivery_ward`, `attending_clinician`, and mother/father MRN lookup.

---

## 3. API Integration & Types (`api/patients.ts`, `types/patients.ts`)

- **Types:** `Patient`, `PatientDemographics`, `BiometricData`, `BirthRecord`.
- **Client Functions:**
  - `listPatients(params)` -> `GET /api/patients/`
  - `getPatient(id)` -> `GET /api/patients/{id}/`
  - `createPatient(payload)` -> `POST /api/patients/`
  - `updatePatient(id, payload)` -> `PATCH /api/patients/{id}/`
  - `upsertDemographics(id, payload)` -> `PUT /api/patients/{id}/demographics/`
  - `listBirthRecords(params)` / `createBirthRecord(payload)` -> `/api/patients/births/`

---

## 4. Validation & State

- Validate `date_of_birth <= today` before submission.
- Require at least one contact method (`phone_number` or `email`) for `ACTIVE` patients.
- Prevent selecting the same patient as both `mother` and `father` in `BirthRecordModal`.
- Surface backend field errors inline beneath corresponding inputs.

