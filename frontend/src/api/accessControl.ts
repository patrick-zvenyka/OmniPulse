import { apiRequest, PaginatedResponse, toQueryString } from './client';
import type { AuditLog, BreakGlassOverride, PatientConsent, Role, StaffAccount, UserRoleMapping } from '../types/hospital';

export const accessControlApi = {
  listStaff: (params: { search?: string; role?: string; is_active?: boolean; page?: number } = {}) =>
    apiRequest<PaginatedResponse<StaffAccount>>(`/access-control/staff/${toQueryString(params)}`),
  createStaff: (data: Partial<StaffAccount>) =>
    apiRequest<StaffAccount>('/access-control/staff/', { method: 'POST', body: JSON.stringify(data) }),
  updateStaff: (id: number, data: Partial<StaffAccount>) =>
    apiRequest<StaffAccount>(`/access-control/staff/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteStaff: (id: number) =>
    apiRequest<void>(`/access-control/staff/${id}/`, { method: 'DELETE' }),
  toggleStaffActive: (id: number) =>
    apiRequest<StaffAccount>(`/access-control/staff/${id}/toggle-active/`, { method: 'POST', body: '{}' }),
  resetStaffPassword: (id: number, password: string) =>
    apiRequest<{ detail: string }>(`/access-control/staff/${id}/reset-password/`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  listRoles: (params: { search?: string } = {}) =>
    apiRequest<PaginatedResponse<Role>>(`/access-control/roles/${toQueryString(params)}`),
  createRole: (data: Partial<Role>) =>
    apiRequest<Role>('/access-control/roles/', { method: 'POST', body: JSON.stringify(data) }),
  updateRole: (id: number, data: Partial<Role>) =>
    apiRequest<Role>(`/access-control/roles/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteRole: (id: number) =>
    apiRequest<void>(`/access-control/roles/${id}/`, { method: 'DELETE' }),

  listUserRoles: (params: { user_identifier?: string; is_active?: boolean } = {}) =>
    apiRequest<PaginatedResponse<UserRoleMapping>>(`/access-control/user-roles/${toQueryString(params)}`),
  assignUserRole: (data: Partial<UserRoleMapping>) =>
    apiRequest<UserRoleMapping>('/access-control/user-roles/', { method: 'POST', body: JSON.stringify(data) }),
  updateUserRole: (id: number, data: Partial<UserRoleMapping>) =>
    apiRequest<UserRoleMapping>(`/access-control/user-roles/${id}/`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteUserRole: (id: number) =>
    apiRequest<void>(`/access-control/user-roles/${id}/`, { method: 'DELETE' }),

  listBreakGlass: (
    params: { search?: string; is_active?: boolean; reviewed_by_auditor?: boolean; page?: number } = {},
  ) => apiRequest<PaginatedResponse<BreakGlassOverride>>(`/access-control/break-glass/${toQueryString(params)}`),
  initiateBreakGlass: (data: Partial<BreakGlassOverride>) =>
    apiRequest<BreakGlassOverride>('/access-control/break-glass/', { method: 'POST', body: JSON.stringify(data) }),
  revokeBreakGlass: (id: number) =>
    apiRequest<BreakGlassOverride>(`/access-control/break-glass/${id}/revoke/`, { method: 'POST', body: '{}' }),
  markBreakGlassReviewed: (id: number) =>
    apiRequest<BreakGlassOverride>(`/access-control/break-glass/${id}/mark-reviewed/`, {
      method: 'POST',
      body: '{}',
    }),
  listConsents: (patientId: number) =>
    apiRequest<PaginatedResponse<PatientConsent>>(`/access-control/consents/${toQueryString({ patient: patientId })}`),
  createConsent: (data: Partial<PatientConsent>) =>
    apiRequest<PatientConsent>('/access-control/consents/', { method: 'POST', body: JSON.stringify(data) }),
  listAuditLogs: (
    params: {
      action?: string;
      resource_type?: string;
      search?: string;
      date_from?: string;
      date_to?: string;
      page?: number;
    } = {},
  ) => apiRequest<PaginatedResponse<AuditLog>>(`/access-control/audit-logs/${toQueryString(params)}`),
};
