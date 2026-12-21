export interface HealthStatus {
  system: string;
  hospital_name: string;
  hospital_code: string;
  deployment_mode: string;
  status: string;
}

export interface PatientDemographics {
  primary_language: string;
  marital_status: 'SINGLE' | 'MARRIED' | 'DIVORCED' | 'WIDOWED';
  occupation: string;
  insurance_provider: string;
  insurance_policy_number: string;
  emergency_contact_name: string;
  emergency_contact_relationship: string;
  emergency_contact_phone: string;
}

export interface BiometricData {
  id: number;
  biometric_type: 'FINGERPRINT' | 'IRIS' | 'FACE';
  template_hash: string;
  quality_score: number;
  captured_at: string;
}

export interface Patient {
  id: number;
  mrn: string;
  national_id?: string | null;
  first_name: string;
  last_name: string;
  middle_name?: string;
  gender: 'M' | 'F' | 'O';
  date_of_birth: string;
  blood_type: string;
  address?: string;
  phone_number?: string;
  email?: string;
  status: 'ACTIVE' | 'ADMITTED' | 'DISCHARGED' | 'DECEASED' | 'INACTIVE';
  demographics?: PatientDemographics | null;
  biometrics?: BiometricData[];
  created_at?: string;
}

export interface BirthRecord {
  id: number;
  record_number: string;
  child_first_name: string;
  child_last_name: string;
  gender: 'M' | 'F' | 'O';
  date_of_birth: string;
  mother: number | null;
  mother_mrn?: string;
  father: number | null;
  father_mrn?: string;
  delivery_ward: string;
  attending_clinician: string;
  status: 'PENDING' | 'REGISTERED' | 'REJECTED';
}

export interface WardBed {
  id: number;
  department: number;
  bed_number: string;
  room_number: string;
  status: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'RESERVED';
  current_patient: number | null;
  current_patient_mrn?: string;
  current_patient_name?: string | null;
  updated_at: string;
}

export interface Department {
  id: number;
  code: string;
  name: string;
  department_type: string;
  building_wing: string;
  floor: string;
  bed_capacity: number;
  available_beds: number;
  extension_number: string;
  contact_email?: string;
  is_active: boolean;
  beds?: WardBed[];
}

export interface ProfessionalCouncilCredential {
  id: number;
  practitioner: number;
  council_name: string;
  registration_number: string;
  cadre: string;
  date_issued: string;
  expiry_date: string;
  status: string;
}

export interface ClinicalRoleAssignment {
  id: number;
  practitioner: number;
  department: number;
  department_name?: string;
  department_code?: string;
  role_title: string;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
}

export interface Practitioner {
  id: number;
  employee_id: string;
  license_number: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone_number?: string;
  primary_specialty: string;
  status: 'ACTIVE' | 'ON_LEAVE' | 'SUSPENDED' | 'RETIRED' | 'INACTIVE';
  council_credentials?: ProfessionalCouncilCredential[];
  role_assignments?: ClinicalRoleAssignment[];
}

export interface VitalSign {
  id: number;
  encounter: number;
  temperature_celsius: string | null;
  systolic_bp: number | null;
  diastolic_bp: number | null;
  heart_rate_bpm: number | null;
  respiratory_rate_bpm: number | null;
  oxygen_saturation_pct: string | null;
  height_cm: string | null;
  weight_kg: string | null;
  recorded_at: string;
}

export interface DiagnosisICD11 {
  id: number;
  encounter: number;
  icd11_code: string;
  description: string;
  diagnosis_type: 'PRELIMINARY' | 'PRIMARY' | 'SECONDARY' | 'DIFFERENTIAL';
  recorded_at: string;
}

export interface Referral {
  id: number;
  referral_number: string;
  encounter: number;
  referring_practitioner: number | null;
  target_department: number | null;
  target_department_name?: string;
  external_facility_name: string;
  target_specialty: string;
  reason: string;
  priority: 'ROUTINE' | 'URGENT' | 'EMERGENCY';
  status: 'PENDING' | 'ACCEPTED' | 'COMPLETED' | 'REJECTED';
  created_at: string;
}

export interface Encounter {
  id: number;
  encounter_number: string;
  encounter_type: 'OUTPATIENT' | 'INPATIENT' | 'EMERGENCY' | 'SURGICAL' | 'FOLLOW_UP';
  patient: number;
  patient_mrn?: string;
  patient_name?: string;
  practitioner: number | null;
  practitioner_name?: string | null;
  department: number;
  department_name?: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  chief_complaint?: string;
  checked_in_at: string;
  discharged_at: string | null;
  vital_signs?: VitalSign[];
  diagnoses?: DiagnosisICD11[];
  referrals_initiated?: Referral[];
}

export interface Pharmacy {
  id: number;
  department: number | null;
  department_name?: string;
  unit_code: string;
  pharmacy_name: string;
  pharmacy_type: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
}

export interface PharmacyInventory {
  id: number;
  pharmacy: number;
  drug_code: string;
  drug_name: string;
  batch_number: string;
  dosage_form: string;
  quantity_on_hand: number;
  reorder_level: number;
  expiry_date: string;
  unit_price: string;
  is_low_stock: boolean;
  is_expired: boolean;
}

export interface DispensationItem {
  id?: number;
  inventory_item: number;
  drug_name?: string;
  drug_code?: string;
  quantity_dispensed: number;
  dosage_instructions: string;
  unit_price?: string;
  total_price?: string;
}

export interface MedicationDispensation {
  id: number;
  dispensation_number: string;
  encounter: number | null;
  patient: number;
  patient_mrn?: string;
  prescriber: number | null;
  prescriber_name?: string | null;
  pharmacy: number;
  status: 'PRESCRIBED' | 'DISPENSED' | 'PARTIALLY_DISPENSED' | 'CANCELLED';
  dispensed_at: string | null;
  items: DispensationItem[];
  created_at: string;
}

export interface CauseOfDeathSequence {
  id: number;
  line_type: 'IMMEDIATE_A' | 'INTERMEDIATE_B' | 'INTERMEDIATE_C' | 'UNDERLYING_D';
  condition_description: string;
  icd11_code: string;
  interval_onset_to_death: string;
}

export interface ContributingCondition {
  id: number;
  condition_description: string;
  icd11_code: string;
  interval_onset_to_death: string;
}

export interface DeathRegistration {
  id: number;
  registration_number: string;
  patient: number;
  patient_mrn?: string;
  date_of_death: string;
  place_of_death_type: string;
  department: number | null;
  certifying_practitioner: number | null;
  certifying_practitioner_name?: string | null;
  registration_date: string;
  status: 'DRAFT' | 'CERTIFIED' | 'REGISTERED' | 'VOIDED';
  cause_sequences: CauseOfDeathSequence[];
  contributing_conditions: ContributingCondition[];
}

export interface Role {
  id: number;
  name: string;
  description: string;
  capabilities: Record<string, boolean>;
  created_at: string;
}

export interface UserRoleMapping {
  id: number;
  user_identifier: string;
  role: number;
  role_name?: string;
  granted_by: string;
  granted_at: string;
  expires_at: string | null;
  is_active: boolean;
}

export interface BreakGlassOverride {
  id: number;
  override_code: string;
  practitioner: number;
  practitioner_name?: string;
  patient: number;
  patient_mrn?: string;
  encounter: number | null;
  justification: string;
  emergency_reason: string;
  initiated_at: string;
  revoked_at: string | null;
  is_active: boolean;
  reviewed_by_auditor: boolean;
}

export interface PatientConsent {
  id: number;
  patient: number;
  patient_mrn?: string;
  consent_type: 'GENERAL_TREATMENT' | 'INTERNAL_SHARING' | 'RESEARCH' | 'EMERGENCY_ONLY' | 'RESTRICTED';
  is_granted: boolean;
  notes: string;
  updated_at: string;
}

export interface StaffAccount {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'SYSTEM_ADMIN' | 'MEDICAL_SUPERINTENDENT' | 'MATRON' | 'DOCTOR' | 'NURSE' | 'STUDENT_NURSE';
  role_label?: string;
  department: number | null;
  department_name?: string | null;
  practitioner: number | null;
  is_active: boolean;
  is_staff: boolean;
  date_joined: string;
  last_login: string | null;
  password?: string;
}

export interface AuditLog {
  id: number;
  actor_id: string;
  actor_role: string;
  action: string;
  resource_type: string;
  resource_id: string;
  patient: number | null;
  patient_mrn?: string;
  ip_address: string | null;
  timestamp: string;
}

