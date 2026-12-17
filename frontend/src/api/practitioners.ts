import { apiRequest, PaginatedResponse, toQueryString } from './client';
import type { ClinicalRoleAssignment, Practitioner, ProfessionalCouncilCredential } from '../types/hospital';

export const practitionersApi = {
  list: (params: { search?: string; status?: string } = {}) =>
    apiRequest<PaginatedResponse<Practitioner>>(`/practitioners/${toQueryString(params)}`),
  get: (id: number) => apiRequest<Practitioner>(`/practitioners/${id}/`),
  create: (data: Partial<Practitioner>) =>
    apiRequest<Practitioner>('/practitioners/', { method: 'POST', body: JSON.stringify(data) }),
  addCredential: (id: number, data: Partial<ProfessionalCouncilCredential>) =>
    apiRequest<ProfessionalCouncilCredential>(`/practitioners/${id}/credentials/`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  assignRole: (id: number, data: Partial<ClinicalRoleAssignment>) =>
    apiRequest<ClinicalRoleAssignment>(`/practitioners/${id}/assignments/`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listRoster: (departmentId?: number) =>
    apiRequest<PaginatedResponse<ClinicalRoleAssignment>>(
      `/practitioners/assignments/${toQueryString({ department: departmentId, is_active: true })}`,
    ),
};

