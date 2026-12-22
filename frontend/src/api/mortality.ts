import { apiRequest, PaginatedResponse, toQueryString } from './client';
import type { DeathRegistration } from '../types/hospital';

export const mortalityApi = {
  list: (params: { search?: string; status?: string; place_of_death_type?: string } = {}) =>
    apiRequest<PaginatedResponse<DeathRegistration>>(`/mortality/${toQueryString(params)}`),
  get: (id: number) => apiRequest<DeathRegistration>(`/mortality/${id}/`),
  create: (data: Partial<DeathRegistration>) =>
    apiRequest<DeathRegistration>('/mortality/', { method: 'POST', body: JSON.stringify(data) }),
  addCause: (id: number, data: Record<string, unknown>) =>
    apiRequest<unknown>(`/mortality/${id}/causes/`, { method: 'POST', body: JSON.stringify(data) }),
  certify: (id: number) =>
    apiRequest<DeathRegistration>(`/mortality/${id}/certify/`, { method: 'POST', body: '{}' }),
};
