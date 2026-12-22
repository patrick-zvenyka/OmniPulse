import { apiRequest, PaginatedResponse, toQueryString } from './client';
import type { Department, WardBed } from '../types/hospital';

export const departmentsApi = {
  list: (params: { search?: string; department_type?: string } = {}) =>
    apiRequest<PaginatedResponse<Department>>(`/departments/${toQueryString(params)}`),
  get: (id: number) => apiRequest<Department>(`/departments/${id}/`),
  create: (data: Partial<Department>) =>
    apiRequest<Department>('/departments/', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Department>) =>
    apiRequest<Department>(`/departments/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  listBeds: (departmentId: number) =>
    apiRequest<WardBed[]>(`/departments/${departmentId}/beds/`),
  listAllBeds: (params: { department?: number; status?: string; search?: string } = {}) =>
    apiRequest<PaginatedResponse<WardBed>>(`/departments/beds/${toQueryString(params)}`),
  createBed: (data: { department: number; bed_number: string; room_number?: string; status?: WardBed['status'] }) =>
    apiRequest<WardBed>('/departments/beds/', { method: 'POST', body: JSON.stringify(data) }),
  updateBed: (bedId: number, data: Partial<WardBed>) =>
    apiRequest<WardBed>(`/departments/beds/${bedId}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  assignBed: (bedId: number, patientId: number) =>
    apiRequest<WardBed>(`/departments/beds/${bedId}/assign/`, {
      method: 'POST',
      body: JSON.stringify({ patient_id: patientId }),
    }),
  releaseBed: (bedId: number) =>
    apiRequest<WardBed>(`/departments/beds/${bedId}/release/`, { method: 'POST', body: '{}' }),
};
