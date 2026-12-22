import { apiRequest, PaginatedResponse, toQueryString } from './client';
import type { DiagnosisICD11, Encounter, Referral, VitalSign } from '../types/hospital';

export const encountersApi = {
  list: (params: { search?: string; encounter_type?: string; status?: string; department?: number } = {}) =>
    apiRequest<PaginatedResponse<Encounter>>(`/encounters/${toQueryString(params)}`),
  get: (id: number) => apiRequest<Encounter>(`/encounters/${id}/`),
  create: (data: Partial<Encounter>) =>
    apiRequest<Encounter>('/encounters/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Encounter>) =>
    apiRequest<Encounter>(`/encounters/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  addVitals: (id: number, data: Partial<VitalSign>) =>
    apiRequest<VitalSign>(`/encounters/${id}/vitals/`, { method: 'POST', body: JSON.stringify(data) }),
  addDiagnosis: (id: number, data: Partial<DiagnosisICD11>) =>
    apiRequest<DiagnosisICD11>(`/encounters/${id}/diagnoses/`, { method: 'POST', body: JSON.stringify(data) }),
  addReferral: (id: number, data: Partial<Referral>) =>
    apiRequest<Referral>(`/encounters/${id}/referrals/`, { method: 'POST', body: JSON.stringify(data) }),
  listReferrals: (
    params: { search?: string; status?: string; priority?: string; target_department?: number; page?: number } = {},
  ) => apiRequest<PaginatedResponse<Referral>>(`/encounters/referrals/${toQueryString(params)}`),
  createReferral: (data: Partial<Referral>) =>
    apiRequest<Referral>('/encounters/referrals/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateReferralStatus: (id: number, status: Referral['status']) =>
    apiRequest<Referral>(`/encounters/referrals/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

