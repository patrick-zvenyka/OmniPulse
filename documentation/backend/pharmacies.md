# `pharmacies` App — Backend Walkthrough Plan

**Location:** `backend/core_api/apps/pharmacies/`  
**Base URL:** `/api/pharmacies/`  
**Purpose:** Hospital inpatient/outpatient pharmacies, drug inventory, and medication dispensations.

---

## 1. Models (`models.py`)

### `Pharmacy`
- **Fields:** `department` (FK -> `departments.Department`, nullable, related_name `pharmacies`), `unit_code` (unique, indexed), `pharmacy_name`, `pharmacy_type` (`MAIN_INPATIENT`, `OUTPATIENT`, `EMERGENCY`, `SPECIALTY`), `status` (`ACTIVE`, `SUSPENDED`, `CLOSED`), `created_at`.
- **Role:** Represents a hospital pharmacy or satellite dispensary unit.

### `PharmacyInventory`
- **Fields:** `pharmacy` (FK -> `Pharmacy`, related_name `inventory_items`), `drug_code` (indexed), `drug_name`, `batch_number`, `dosage_form`, `quantity_on_hand`, `reorder_level`, `expiry_date`, `unit_price`, `last_restocked_at`.
- **Role:** Tracks batch-level stock, reorder thresholds, and expiration dates.

### `MedicationDispensation`
- **Fields:** `dispensation_number` (unique, indexed), `encounter` (FK -> `encounters.Encounter`, nullable, related_name `dispensations`), `patient` (FK -> `patients.Patient`, related_name `dispensations`), `prescriber` (FK -> `practitioners.Practitioner`, nullable, related_name `prescribed_dispensations`), `pharmacy` (FK -> `Pharmacy`, related_name `dispensations`), `status` (`PRESCRIBED`, `DISPENSED`, `PARTIALLY_DISPENSED`, `CANCELLED`), `dispensed_at` (nullable), `created_at`.
- **Role:** Prescription order and dispensation header for a patient.

### `DispensationItem`
- **Fields:** `dispensation` (FK -> `MedicationDispensation`, related_name `items`), `inventory_item` (FK -> `PharmacyInventory`, related_name `dispensation_items`), `quantity_dispensed`, `dosage_instructions`, `unit_price`, `total_price`.
- **Role:** Line items linking dispensed quantities to specific inventory batches.

---

## 2. Serializers (`serializers.py`)

- **`PharmacySerializer`** (`ModelSerializer` for `Pharmacy`): Includes `department_name` (`read_only`).
- **`PharmacyInventorySerializer`** (`ModelSerializer` for `PharmacyInventory`): Includes computed `is_low_stock` (`quantity_on_hand <= reorder_level`) and `is_expired` (`expiry_date < today`) booleans (`read_only`). Validates `quantity_on_hand >= 0` and `unit_price >= 0`.
- **`DispensationItemSerializer`** (`ModelSerializer` for `DispensationItem`): Includes `drug_name` and `drug_code` (`read_only`). Validates `quantity_dispensed > 0` and `quantity_dispensed <= inventory_item.quantity_on_hand`; computes `total_price = quantity_dispensed * unit_price`.
- **`MedicationDispensationSerializer`** (`ModelSerializer` for `MedicationDispensation`): Includes nested `items` (`DispensationItemSerializer`, `many=True`) plus `patient_mrn` and `prescriber_name` (`read_only`).

---

## 3. Views & URLs (`views.py`, `urls.py`)

- **`PharmacyViewSet`** (`ModelViewSet`):
  - `GET/POST /api/pharmacies/` and `GET/PATCH /api/pharmacies/{id}/`.
- **`PharmacyInventoryViewSet`** (`ModelViewSet`):
  - `GET /api/pharmacies/inventory/` — Search by `drug_code`, `drug_name`, `batch_number`; filter by `pharmacy` or `?low_stock=true`.
  - `POST/PATCH /api/pharmacies/inventory/` — Add or restock inventory batches.
- **`MedicationDispensationViewSet`** (`ModelViewSet`):
  - `GET/POST /api/pharmacies/dispensations/` — List prescriptions/dispensations (filter by `patient`, `pharmacy`, `status`).
  - `@action` `POST /api/pharmacies/dispensations/{id}/dispense/` — Atomically decrements `PharmacyInventory.quantity_on_hand` inside `transaction.atomic()`, sets `status = 'DISPENSED'`, and records `dispensed_at`.

---

## 4. Forms (`forms.py`)

- **`PharmacyInventoryForm`** (`ModelForm` for `PharmacyInventory`): Validates `quantity_on_hand >= 0`, `reorder_level >= 0`, and `expiry_date > today` on new stock intake.
- **`MedicationDispensationForm`** (`ModelForm` for `MedicationDispensation`): Ensures `pharmacy.status == 'ACTIVE'`.
- **`DispensationItemForm`** (`ModelForm` for `DispensationItem`): Validates `0 < quantity_dispensed <= inventory_item.quantity_on_hand` and prevents dispensing expired batches.

