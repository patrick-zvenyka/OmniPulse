# `access_control` Module — Frontend Walkthrough Plan

**Location:** `frontend/src/` (`pages/access_control/`, `api/accessControl.ts`, `types/accessControl.ts`)  
**Route Prefix:** `/access-control`  
**Backend API:** `/api/access-control/` ([backend plan](../backend/access_control.md))

---

## 1. Pages & Routes

- **`/access-control/roles`** (`RolesAndUsersPage.tsx`) — Manage hospital RBAC `Role` definitions and `UserRoleMapping` assignments.
- **`/access-control/break-glass`** (`BreakGlassLogPage.tsx`) — Active and historical `BreakGlassOverride` events with auditor review controls.
- **`/access-control/audit-logs`** (`AuditLogsPage.tsx`) — Searchable, read-only local `AuditLog` viewer for hospital compliance officers.
- *(Embedded in Patient Profile)* **Consent Tab** (`PatientConsentPanel.tsx`) — Manage `PatientConsent` flags per patient.

---

## 2. Components & UI Structure

- **`RoleCapabilitiesMatrix`**: Interactive JSON permission toggle grid for creating/editing `Role.capabilities`.
- **`UserRoleAssignmentModal`**: Maps `user_identifier` (hospital username or employee ID) to a `Role` with optional `expires_at` date.
- **`BreakGlassModal` & `BreakGlassBanner`**:
  - Triggered when a clinician requests emergency acute-care access to a restricted patient chart; requires `emergency_reason` and `justification`.
  - Displays a persistent warning banner while an override is active, with a "Revoke Override" action.
- **`BreakGlassReviewTable`**: Allows auditors to filter unreviewed overrides (`reviewed_by_auditor === false`) and mark them reviewed.
- **`PatientConsentPanel`**: Toggle switches for `GENERAL_TREATMENT`, `INTERNAL_SHARING`, `RESEARCH`, `EMERGENCY_ONLY`, and `RESTRICTED` with `notes`.
- **`AuditLogTable`**: Filterable by `actor_id`, `action` (`READ`, `CREATE`, `UPDATE`, `DELETE`, `BREAK_GLASS`, `EXPORT`), `resource_type`, `patient` MRN, and date range.

---

## 3. API Integration & Types (`api/accessControl.ts`, `types/accessControl.ts`)

- **Types:** `Role`, `UserRoleMapping`, `BreakGlassOverride`, `PatientConsent`, `AuditLog`.
- **Client Functions:**
  - `listRoles()` / `createRole(payload)` / `updateRole(id, payload)`
  - `listUserRoles(params)` / `assignUserRole(payload)`
  - `listBreakGlass(params)` / `initiateBreakGlass(payload)` / `revokeBreakGlass(id)` / `markBreakGlassReviewed(id)`
  - `listPatientConsents(patientId)` / `upsertPatientConsent(payload)`
  - `listAuditLogs(params)` -> `GET /api/access-control/audit-logs/`

---

## 4. Validation & State

- Require non-empty `emergency_reason` and `justification` before submitting `BreakGlassModal`.
- Protect `/access-control/*` routes with an RBAC `RequireCapability` guard so only authorized administrators and compliance auditors can access role management and audit logs.

