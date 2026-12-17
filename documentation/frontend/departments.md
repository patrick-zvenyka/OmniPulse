# `departments` Module — Frontend Walkthrough Plan

**Location:** `frontend/src/` (`pages/departments/`, `api/departments.ts`, `types/departments.ts`)  
**Route Prefix:** `/departments`  
**Backend API:** `/api/departments/` ([backend plan](../backend/departments.md))

---

## 1. Pages & Routes

- **`/departments`** (`DepartmentsOverviewPage.tsx`) — Grid of hospital departments and wards showing `department_type`, building wing/floor, extension number, and live bed occupancy (`available_beds / bed_capacity`).
- **`/departments/:id/beds`** (`WardBedBoardPage.tsx`) — Visual ward bed board displaying individual `WardBed` tiles grouped by `room_number` and status.

---

## 2. Components & UI Structure

- **`DepartmentCard`**: Displays department code, name, type badge (`INPATIENT_WARD`, `EMERGENCY`, `SURGICAL`, etc.), occupancy progress bar, and link to bed board.
- **`DepartmentFormModal`**: Create/edit department metadata (`code`, `name`, `department_type`, `building_wing`, `floor`, `bed_capacity`, `extension_number`).
- **`BedStatusBoard`**: Color-coded grid of `WardBed` tiles:
  - `AVAILABLE` (green) — Click opens **Assign Patient Modal**.
  - `OCCUPIED` (blue) — Shows assigned patient MRN/name; click opens **Release Bed** confirmation.
  - `RESERVED` / `MAINTENANCE` (amber/gray) — Status toggle controls.
- **`AssignBedModal`**: Patient MRN search picker that calls the bed assignment endpoint.

---

## 3. API Integration & Types (`api/departments.ts`, `types/departments.ts`)

- **Types:** `Department`, `WardBed`, `BedStatus`.
- **Client Functions:**
  - `listDepartments(params)` -> `GET /api/departments/`
  - `createDepartment(payload)` / `updateDepartment(id, payload)` -> `/api/departments/`
  - `listDepartmentBeds(id)` -> `GET /api/departments/{id}/beds/`
  - `assignBed(bedId, patientId)` -> `POST /api/departments/beds/{id}/assign/`
  - `releaseBed(bedId)` -> `POST /api/departments/beds/{id}/release/`

---

## 4. Validation & State

- Enforce `available_beds <= bed_capacity` in `DepartmentFormModal`.
- Optimistically lock or refresh the bed board immediately after `assignBed` / `releaseBed` so two workstations do not double-assign the same bed.

