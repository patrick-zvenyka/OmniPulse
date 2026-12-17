import { apiRequest, PaginatedResponse, toQueryString } from './client';
import type { MedicationDispensation, Pharmacy, PharmacyInventory } from '../types/hospital';

export const pharmaciesApi = {
  list: () => apiRequest<PaginatedResponse<Pharmacy>>('/pharmacies/'),
  listInventory: (params: { pharmacy?: number; search?: string; low_stock?: boolean } = {}) =>
    apiRequest<PaginatedResponse<PharmacyInventory>>(`/pharmacies/inventory/${toQueryString(params)}`),
  createInventory: (data: Partial<PharmacyInventory>) =>
    apiRequest<PharmacyInventory>('/pharmacies/inventory/', { method: 'POST', body: JSON.stringify(data) }),
  listDispensations: (params: { pharmacy?: number; status?: string; search?: string } = {}) =>
    apiRequest<PaginatedResponse<MedicationDispensation>>(`/pharmacies/dispensations/${toQueryString(params)}`),
  createDispensation: (data: Partial<MedicationDispensation>) =>
    apiRequest<MedicationDispensation>('/pharmacies/dispensations/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  dispense: (id: number) =>
    apiRequest<MedicationDispensation>(`/pharmacies/dispensations/${id}/dispense/`, {
      method: 'POST',
      body: '{}',
    }),
};

