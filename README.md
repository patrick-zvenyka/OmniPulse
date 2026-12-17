# OmniPulse

OmniPulse is a locally hosted Hospital Information & Electronic Health Record (EHR) system designed to run on-premises within a single hospital's local infrastructure (localhost or hospital LAN) with zero external cloud dependencies.

## Architecture

OmniPulse uses a decoupled local-first architecture designed to run on-premises:
- **Backend (`backend/core_api`):** Django REST API and admin console backed by a local SQLite database (`db.sqlite3`) by default for self-contained hospital deployment.
- **Frontend (`frontend`):** React web application for clinical workstations, patient intake, ward/bed management, pharmacy dispensing, and hospital administration, communicating with the local Django backend API.

### Core Modules (`backend/core_api/apps/`)

| App | Endpoint | Purpose |
| --- | --- | --- |
| `patients` | `/api/patients/` | Hospital Patient Master Index (MRN), birth records, demographics, and local biometric templates |
| `departments` | `/api/departments/` | Hospital departments, inpatient wards, and bed capacity/occupancy tracking |
| `practitioners` | `/api/practitioners/` | Clinical staff directory, employee IDs, professional credentials, and department assignments |
| `encounters` | `/api/encounters/` | Outpatient, inpatient, emergency, and surgical encounters, vital signs, ICD-11 diagnoses, and referrals |
| `pharmacies` | `/api/pharmacies/` | Hospital inpatient/outpatient pharmacies, drug inventory, and medication dispensations |
| `mortality` | `/api/mortality/` | Hospital mortality registry and WHO ICD-11 death certification |
| `access_control` | `/api/access-control/` | Role-based access control (RBAC), emergency break-glass overrides, patient consent, and local audit logs |

- **Health Check:** `/` and `/api/health/`
- **Admin Console:** `/admin/`

## Local Hosting Setup

### Prerequisites
- **Backend:** Python 3.12+ with Django 5.2+
- **Frontend:** Node.js 20+ and npm (for the React application in `frontend`)

### 1. Backend Setup (Django)

Initialize the local database:

```bash
cd backend/core_api
python3 manage.py makemigrations
python3 manage.py migrate
python3 manage.py createsuperuser
```

### 2. Run the Django Backend Locally

For single-machine local access (`http://127.0.0.1:8000`):

```bash
python3 manage.py runserver 127.0.0.1:8000
```

For hospital LAN access (e.g. from clinical workstations on the local network):

```bash
export OMNIPULSE_ALLOWED_HOSTS="localhost,127.0.0.1,192.168.1.50"
python3 manage.py runserver 0.0.0.0:8000
```

### Configuration Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `OMNIPULSE_HOSPITAL_NAME` | `OmniPulse General Hospital` | Display name of the hospital |
| `OMNIPULSE_HOSPITAL_CODE` | `OPGH-001` | Local hospital identifier code |
| `OMNIPULSE_ALLOWED_HOSTS` | `localhost,127.0.0.1,[::1]` | Comma-separated allowed hostnames/IPs |
| `OMNIPULSE_DB_PATH` | `backend/core_api/db.sqlite3` | Path to the local SQLite database file |
| `DJANGO_DEBUG` | `True` | Enable/disable Django debug mode |
| `DJANGO_SECRET_KEY` | *(dev key)* | Secret key for production/LAN deployments |

### 3. Frontend Setup (React)

From `frontend`, install dependencies and start the local development server (pointing to the Django backend at `http://127.0.0.1:8000`):

```bash
cd frontend
npm install
npm run dev
```

For production on-premises hosting, build the static React bundle and serve it over the hospital LAN:

```bash
cd frontend
npm run build
```

### 4. Run Backend Verification Checks & Tests

```bash
cd backend/core_api
python3 manage.py check
python3 manage.py test
```
