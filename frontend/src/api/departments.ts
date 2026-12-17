import { apiRequest, PaginatedResponse, toQueryString } from './client';
import type { Department, WardBed } from '../types/hospital';

export const departmentsApi = {
  list: (params: { search?: string; department_type?: string } = {}) =>
    apiRequest<PaginatedResponse<Department>>(`/departments/${toQueryString(params)}`),
  get: (id: number) => apiRequest<Department>(`/departments/${id}/`),
  create: (data: Partial<Department>) =>
    apiRequest<Department>('/departments/', { method: 'POST', body: JSON.stringify(data) }),
  listBeds: (departmentId: number) =>
    apiRequest<WardBed[]>(`/departments/${departmentId}/beds/`),
  assignBed: (bedId: number, patientId: number) =>
    apiRequest<WardBed>(`/departments/beds/${bedId}/assign/`, {
      method: 'POST',
      body: JSON.stringify({ patient_id: patientId }),
    }),
  releaseBed: (bedId: number) =>
    apiRequest<WardBed>(`/departments/beds/${bedId}/release/`, { method: 'POST', body: '{}' }),
};

