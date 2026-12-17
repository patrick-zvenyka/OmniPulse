import { apiRequest, PaginatedResponse, toQueryString } from './client';
import type { BirthRecord, Patient, PatientDemographics } from '../types/hospital';

export const patientsApi = {
  list: (params: { search?: string; status?: string; gender?: string } = {}) =>
    apiRequest<PaginatedResponse<Patient>>(`/patients/${toQueryString(params)}`),
  get: (id: number) => apiRequest<Patient>(`/patients/${id}/`),
  create: (data: Partial<Patient>) =>
    apiRequest<Patient>('/patients/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Patient>) =>
    apiRequest<Patient>(`/patients/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  upsertDemographics: (id: number, data: Partial<PatientDemographics>) =>
    apiRequest<PatientDemographics>(`/patients/${id}/demographics/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  listBirths: (params: { search?: string } = {}) =>
    apiRequest<PaginatedResponse<BirthRecord>>(`/patients/births/${toQueryString(params)}`),
  createBirth: (data: Partial<BirthRecord>) =>
    apiRequest<BirthRecord>('/patients/births/', { method: 'POST', body: JSON.stringify(data) }),
};

