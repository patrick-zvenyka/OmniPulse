# `pharmacies` Module — Frontend Walkthrough Plan

**Location:** `frontend/src/` (`pages/pharmacies/`, `api/pharmacies.ts`, `types/pharmacies.ts`)  
**Route Prefix:** `/pharmacies`  
**Backend API:** `/api/pharmacies/` ([backend plan](../backend/pharmacies.md))

---

## 1. Pages & Routes

- **`/pharmacies`** (`PharmacyDashboardPage.tsx`) — Hospital pharmacy unit selector (`MAIN_INPATIENT`, `OUTPATIENT`, `EMERGENCY`, `SPECIALTY`) with quick links to inventory and dispensing queue.
- **`/pharmacies/inventory`** (`PharmacyInventoryPage.tsx`) — Batch-level drug inventory table with search (`drug_code`, `drug_name`, `batch_number`), low-stock toggle, and restock modal.
- **`/pharmacies/dispensations`** (`DispensationsQueuePage.tsx`) — Prescription/dispensation queue (`PRESCRIBED`, `PARTIALLY_DISPENSED`, `DISPENSED`, `CANCELLED`).
- **`/pharmacies/dispensations/:id`** (`DispensationDetailPage.tsx`) — Line-item verification and "Dispense Medication" action.

---

## 2. Components & UI Structure

- **`PharmacySelector`**: Dropdown switching active hospital pharmacy unit across inventory and dispensation views.
- **`InventoryTable`**: Displays `drug_code`, `drug_name`, `batch_number`, `dosage_form`, `quantity_on_hand`, `reorder_level`, `expiry_date`, and `unit_price` with `Low Stock` and `Expired` warning badges.
- **`RestockModal`**: Add new drug batch or increment `quantity_on_hand` on existing stock.
- **`PrescriptionBuilderModal`**: Select patient MRN, optional encounter, prescriber, pharmacy, and add `DispensationItem` rows with `dosage_instructions` and auto-calculated `total_price`.
- **`DispenseConfirmBar`**: Triggers atomic dispensation (`POST /api/pharmacies/dispensations/{id}/dispense/`) and refreshes stock counts.

---

## 3. API Integration & Types (`api/pharmacies.ts`, `types/pharmacies.ts`)

- **Types:** `Pharmacy`, `PharmacyInventory`, `MedicationDispensation`, `DispensationItem`.
- **Client Functions:**
  - `listPharmacies()` -> `GET /api/pharmacies/`
  - `listInventory(params)` / `upsertInventory(payload)` -> `/api/pharmacies/inventory/`
  - `listDispensations(params)` / `createDispensation(payload)` -> `/api/pharmacies/dispensations/`
  - `dispenseMedication(id)` -> `POST /api/pharmacies/dispensations/{id}/dispense/`

---

## 4. Validation & State

- Block selecting expired batches (`is_expired === true`) or quantities exceeding `quantity_on_hand` in `PrescriptionBuilderModal`.
- Disable "Dispense" button once `status === 'DISPENSED'` or `'CANCELLED'` to prevent duplicate submissions.

