# `mortality` Module — Frontend Walkthrough Plan

**Location:** `frontend/src/` (`pages/mortality/`, `api/mortality.ts`, `types/mortality.ts`)  
**Route Prefix:** `/mortality`  
**Backend API:** `/api/mortality/` ([backend plan](../backend/mortality.md))

---

## 1. Pages & Routes

- **`/mortality`** (`MortalityRegistryPage.tsx`) — Hospital mortality log filterable by `status` (`DRAFT`, `CERTIFIED`, `REGISTERED`, `VOIDED`), `place_of_death_type`, and `department`.
- **`/mortality/new`** (`DeathRegistrationFormPage.tsx`) — Create a `DRAFT` death registration linked to a patient MRN.
- **`/mortality/:id`** (`DeathCertificatePage.tsx`) — WHO ICD-11 death certificate editor (Part I causal chain + Part II contributing conditions) and certification workflow.

---

## 2. Components & UI Structure

- **`MortalityTable`**: Displays `registration_number`, patient MRN/name, `date_of_death`, `place_of_death_type`, `department`, `certifying_practitioner`, and `status` badge.
- **`DeathRegistrationForm`**: Captures `patient` (MRN search), `date_of_death`, `place_of_death_type` (`INPATIENT_WARD`, `ICU`, `EMERGENCY`, `OPERATING_THEATRE`, `BROUGHT_IN_DEAD`, `OTHER`), `department`, and `certifying_practitioner`.
- **`WhoPartOneChainEditor`**: Ordered builder for `CauseOfDeathSequence` lines:
  - Line `(a)` `IMMEDIATE_A`
  - Line `(b)` `INTERMEDIATE_B`
  - Line `(c)` `INTERMEDIATE_C`
  - Line `(d)` `UNDERLYING_D`
  Each row captures `icd11_code`, `condition_description`, and `interval_onset_to_death`.
- **`WhoPartTwoList`**: Add/view `ContributingCondition` entries.
- **`CertifyButton`**: Confirms certification, locks edits, and reflects the patient's `DECEASED` status across the UI.

---

## 3. API Integration & Types (`api/mortality.ts`, `types/mortality.ts`)

- **Types:** `DeathRegistration`, `CauseOfDeathSequence`, `ContributingCondition`.
- **Client Functions:**
  - `listDeathRegistrations(params)` / `getDeathRegistration(id)` / `createDeathRegistration(payload)`
  - `addCauseOfDeath(id, payload)` -> `POST /api/mortality/{id}/causes/`
  - `certifyDeathRegistration(id)` -> `POST /api/mortality/{id}/certify/`

---

## 4. Validation & State

- Validate `date_of_death <= now()` and `date_of_death >= patient.date_of_birth`.
- Disable "Certify" until `certifying_practitioner` is assigned and at least Line `(a)` (`IMMEDIATE_A`) is recorded.
- Render certified/registered certificates in read-only mode.

