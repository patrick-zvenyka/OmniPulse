# `encounters` Module — Frontend Walkthrough Plan

**Location:** `frontend/src/` (`pages/encounters/`, `api/encounters.ts`, `types/encounters.ts`)  
**Route Prefix:** `/encounters`  
**Backend API:** `/api/encounters/` ([backend plan](../backend/encounters.md))

---

## 1. Pages & Routes

- **`/encounters`** (`EncounterQueuePage.tsx`) — Live hospital encounter queue filterable by `encounter_type` (`OUTPATIENT`, `INPATIENT`, `EMERGENCY`, `SURGICAL`, `FOLLOW_UP`), `status`, and `department`.
- **`/encounters/new`** (`CheckInPage.tsx`) — Patient check-in / admission form linking patient MRN, attending practitioner, department, and `chief_complaint`.
- **`/encounters/:id`** (`EncounterChartPage.tsx`) — Clinical workspace with panels for Vital Signs, ICD-11 Diagnoses, Referrals, and Discharge action.
- **`/encounters/referrals`** (`ReferralsInboxPage.tsx`) — Intra-hospital department referral queue sorted by `priority` (`EMERGENCY`, `URGENT`, `ROUTINE`).

---

## 2. Components & UI Structure

- **`EncounterQueueTable`**: Shows `encounter_number`, patient MRN/name, `encounter_type`, `department_name`, `practitioner_name`, `checked_in_at`, and `status`.
- **`VitalsEntryCard` & `VitalsHistoryTable`**: Form for `temperature_celsius`, `systolic_bp`, `diastolic_bp`, `heart_rate_bpm`, `respiratory_rate_bpm`, `oxygen_saturation_pct`, `height_cm`, `weight_kg` with abnormal-value highlighting.
- **`DiagnosisPanel`**: ICD-11 code + description entry with `diagnosis_type` selector (`PRELIMINARY`, `PRIMARY`, `SECONDARY`, `DIFFERENTIAL`).
- **`ReferralModal`**: Toggle between **Internal Department** (`target_department`) and **External Transfer** (`external_facility_name`), with `target_specialty`, `priority`, and `reason`.
- **`DischargeModal`**: Sets `discharged_at` and transitions encounter `status` to `COMPLETED`.

---

## 3. API Integration & Types (`api/encounters.ts`, `types/encounters.ts`)

- **Types:** `Encounter`, `VitalSign`, `DiagnosisICD11`, `Referral`.
- **Client Functions:**
  - `listEncounters(params)` / `getEncounter(id)` / `createEncounter(payload)` / `updateEncounter(id, payload)`
  - `addVitals(encounterId, payload)` -> `POST /api/encounters/{id}/vitals/`
  - `addDiagnosis(encounterId, payload)` -> `POST /api/encounters/{id}/diagnoses/`
  - `createReferral(encounterId, payload)` -> `POST /api/encounters/{id}/referrals/`
  - `listReferrals(params)` / `updateReferralStatus(id, status)` -> `/api/encounters/referrals/`

---

## 4. Validation & State

- Validate `oxygen_saturation_pct` (`0–100`) and `systolic_bp > diastolic_bp` before submitting vitals.
- Require either `target_department` or `external_facility_name` in `ReferralModal`.
- Validate `discharged_at >= checked_in_at` when completing an encounter.

