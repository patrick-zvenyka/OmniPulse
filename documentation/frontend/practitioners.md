# `practitioners` Module — Frontend Walkthrough Plan

**Location:** `frontend/src/` (`pages/practitioners/`, `api/practitioners.ts`, `types/practitioners.ts`)  
**Route Prefix:** `/practitioners`  
**Backend API:** `/api/practitioners/` ([backend plan](../backend/practitioners.md))

---

## 1. Pages & Routes

- **`/practitioners`** (`StaffDirectoryPage.tsx`) — Searchable hospital clinician directory with filters for `primary_specialty` and `status` (`ACTIVE`, `ON_LEAVE`, `SUSPENDED`, `RETIRED`, `INACTIVE`).
- **`/practitioners/:id`** (`PractitionerDetailPage.tsx`) — Clinician profile showing `employee_id`, `license_number`, council credentials, and department role assignments.
- **`/practitioners/rosters`** (`DepartmentRosterPage.tsx`) — View active clinical staff grouped by hospital department.

---

## 2. Components & UI Structure

- **`PractitionerTable`**: Displays `employee_id`, full name, `primary_specialty`, `license_number`, and `status` badge.
- **`PractitionerFormModal`**: Create/edit clinician contact and specialty details.
- **`CredentialsList`**: Lists `ProfessionalCouncilCredential` records (`council_name`, `registration_number`, `cadre`, `expiry_date`, `status`) with visual warning badges for expiring/expired licenses.
- **`RoleAssignmentPanel`**: Lists `ClinicalRoleAssignment` history and provides an "Assign to Department" form (`department`, `role_title`, `start_date`, `end_date`).

---

## 3. API Integration & Types (`api/practitioners.ts`, `types/practitioners.ts`)

- **Types:** `Practitioner`, `ProfessionalCouncilCredential`, `ClinicalRoleAssignment`.
- **Client Functions:**
  - `listPractitioners(params)` -> `GET /api/practitioners/`
  - `getPractitioner(id)` -> `GET /api/practitioners/{id}/`
  - `createPractitioner(payload)` / `updatePractitioner(id, payload)` -> `/api/practitioners/`
  - `addCredential(id, payload)` -> `POST /api/practitioners/{id}/credentials/`
  - `assignRole(id, payload)` -> `POST /api/practitioners/{id}/assignments/`
  - `listDepartmentRoster(departmentId)` -> `GET /api/practitioners/assignments/?department={departmentId}&is_active=true`

---

## 4. Validation & State

- Validate `expiry_date > date_issued` on credential forms.
- Validate `end_date >= start_date` on role assignment forms.
- Restrict creation/suspension of practitioner accounts to users with administrative RBAC capabilities.

