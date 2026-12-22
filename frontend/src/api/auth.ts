import { apiRequest } from './client';

export type RoleSlug =
  | 'system-admin'
  | 'medical-superintendent'
  | 'matron'
  | 'doctor'
  | 'nurse'
  | 'student-nurse';

export interface AuthUser {
  id: number;
  username: string;
  full_name: string;
  role: string;
  role_label: string;
  role_slug: RoleSlug;
  dashboard_path: string;
  department_id: number | null;
  department_name: string | null;
}

export interface RoleMeta {
  slug: RoleSlug;
  label: string;
  description: string;
  demoUsername: string;
}

export const HOSPITAL_ROLES: RoleMeta[] = [
  {
    slug: 'system-admin',
    label: 'System Admin',
    description: 'RBAC governance, staff accounts, break-glass review, and local audit logs.',
    demoUsername: 'sysadmin',
  },
  {
    slug: 'medical-superintendent',
    label: 'Medical Superintendent',
    description: 'Hospital-wide clinical oversight, bed capacity, referrals, and mortality.',
    demoUsername: 'medsup',
  },
  {
    slug: 'matron',
    label: 'Matron',
    description: 'Ward bed occupancy, nursing rosters, and inpatient care coordination.',
    demoUsername: 'matron',
  },
  {
    slug: 'doctor',
    label: 'Doctor',
    description: 'Active encounters, ICD-11 diagnoses, referrals, and prescriptions.',
    demoUsername: 'doctor',
  },
  {
    slug: 'nurse',
    label: 'Nurse',
    description: 'Admitted patients, vital signs monitoring, and ward bed station.',
    demoUsername: 'nurse',
  },
  {
    slug: 'student-nurse',
    label: 'Student Nurse',
    description: 'Supervised ward rotations, triage queue, and vital signs logging.',
    demoUsername: 'studentnurse',
  },
];

export interface RoleDashboardPayload {
  role: string;
  title: string;
  metrics: Record<string, number>;
  assigned_department?: string;
  role_distribution?: Array<{ role: string; count: number }>;
  staff_users?: Array<{
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    role: string;
    is_active: boolean;
    is_staff: boolean;
    date_joined: string;
  }>;
  recent_audit_logs?: Array<{ id: number; actor_id: string; action: string; resource_type: string; timestamp: string }>;
  pending_referrals?: Array<{ id: number; referral_number: string; target_specialty: string; priority: string }>;
  wards?: Array<{ id: number; code: string; name: string; bed_capacity: number; available_beds: number }>;
  nursing_staff?: Array<{
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    role: string;
    department__name: string | null;
    is_active: boolean;
  }>;
  active_encounters?: Array<{ id: number; encounter_number: string; encounter_type: string; patient__mrn: string; department__name: string; chief_complaint: string }>;
  recent_vitals?: Array<{ id: number; encounter__encounter_number: string; encounter__patient__mrn: string; temperature_celsius: string | null; systolic_bp: number | null; diastolic_bp: number | null; oxygen_saturation_pct: string | null }>;
  triage_queue?: Array<{ id: number; encounter_number: string; patient__mrn: string; department__name: string; encounter_type: string }>;
}

export const authApi = {
  loginRole: (roleSlug: RoleSlug, username: string, password: string) =>
    apiRequest<{ token: string; user: AuthUser }>(`/auth/${roleSlug}/login/`, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  me: () => apiRequest<AuthUser>('/auth/me/'),
  logout: () => apiRequest<{ detail: string }>('/auth/logout/', { method: 'POST', body: '{}' }),
  getDashboard: (roleSlug: RoleSlug) =>
    apiRequest<RoleDashboardPayload>(`/auth/${roleSlug}/dashboard/`),
};

