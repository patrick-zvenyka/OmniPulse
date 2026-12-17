# `departments` App — Backend Walkthrough Plan

**Location:** `backend/core_api/apps/departments/`  
**Base URL:** `/api/departments/`  
**Purpose:** Hospital departments, inpatient wards, and bed capacity/occupancy tracking.

---

## 1. Models (`models.py`)

### `Department`
- **Fields:** `code` (unique, indexed), `name`, `department_type` (`CLINICAL`, `INPATIENT_WARD`, `EMERGENCY`, `DIAGNOSTIC`, `SURGICAL`, `OUTPATIENT`, `ADMIN`), `building_wing`, `floor`, `bed_capacity`, `available_beds`, `extension_number`, `contact_email`, `is_active`, `created_at`, `updated_at`.
- **Role:** Represents a hospital department, clinic, or ward.

### `WardBed`
- **Fields:** `department` (FK -> `Department`, related_name `beds`), `bed_number`, `room_number`, `status` (`AVAILABLE`, `OCCUPIED`, `MAINTENANCE`, `RESERVED`), `current_patient` (OneToOne -> `patients.Patient`, nullable, related_name `assigned_bed`), `updated_at`.
- **Constraints:** `unique_together = ('department', 'bed_number')`.
- **Role:** Tracks individual ward beds and current patient occupancy.

---

## 2. Serializers (`serializers.py`)

- **`WardBedSerializer`** (`ModelSerializer` for `WardBed`): Exposes bed details plus `current_patient_mrn` and `current_patient_name` (`read_only`). Validates that `current_patient` is set when `status == 'OCCUPIED'` and cleared when `status == 'AVAILABLE'`.
- **`DepartmentListSerializer`** (`ModelSerializer` for `Department`): Summary fields (`id`, `code`, `name`, `department_type`, `bed_capacity`, `available_beds`, `is_active`).
- **`DepartmentDetailSerializer`** (`ModelSerializer` for `Department`): Includes nested `beds` (`WardBedSerializer`, `many=True`, `read_only=True`). Validates `available_beds <= bed_capacity`.

---

## 3. Views & URLs (`views.py`, `urls.py`)

- **`DepartmentViewSet`** (`ModelViewSet`):
  - `GET /api/departments/` — List departments/wards, filterable by `department_type` and `is_active`.
  - `POST /api/departments/` — Create a new department/ward.
  - `GET/PATCH /api/departments/{id}/` — Retrieve or update department details.
  - `@action` `GET /api/departments/{id}/beds/` — List all beds in a department.
- **`WardBedViewSet`** (`ModelViewSet`):
  - `GET /api/departments/beds/` — Filterable by `department` and `status` (`AVAILABLE`, `OCCUPIED`, etc.).
  - `@action` `POST /api/departments/beds/{id}/assign/` — Assign a `patient_id` to an available bed (atomically updates `WardBed.status = 'OCCUPIED'` and recalculates `Department.available_beds`).
  - `@action` `POST /api/departments/beds/{id}/release/` — Discharge/release patient from bed and recalculate `available_beds`.

---

## 4. Forms (`forms.py`)

- **`DepartmentForm`** (`ModelForm` for `Department`): Enforces `available_beds <= bed_capacity` and non-negative integer values.
- **`WardBedForm`** (`ModelForm` for `WardBed`): Validates consistency between `status` and `current_patient` (e.g., cannot mark `AVAILABLE` while a patient is assigned).

