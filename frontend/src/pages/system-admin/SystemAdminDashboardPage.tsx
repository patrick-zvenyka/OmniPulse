import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileSearch, KeyRound, RefreshCw, ShieldAlert, ShieldCheck, Users } from 'lucide-react';
import { accessControlApi } from '../../api/accessControl';
import { authApi, type RoleDashboardPayload } from '../../api/auth';
import { apiRequest } from '../../api/client';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type {
  AuditLog,
  BreakGlassOverride,
  HealthStatus,
  Role,
  UserRoleMapping,
} from '../../types/hospital';

export function SystemAdminDashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<RoleDashboardPayload | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [userRoles, setUserRoles] = useState<UserRoleMapping[]>([]);
  const [overrides, setOverrides] = useState<BreakGlassOverride[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [auditFilter, setAuditFilter] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [error, setError] = useState('');

  const [roleForm, setRoleForm] = useState({ name: '', description: '' });
  const [mappingForm, setMappingForm] = useState({
    user_identifier: '',
    role: '',
    granted_by: '',
  });

  const loadAll = async () => {
    try {
      setError('');
      const [dash, healthData, rolesRes, userRolesRes, bgRes, logsRes] = await Promise.all([
        authApi.getDashboard('system-admin'),
        apiRequest<HealthStatus>('/health/'),
        accessControlApi.listRoles(),
        accessControlApi.listUserRoles(),
        accessControlApi.listBreakGlass(),
        accessControlApi.listAuditLogs({ action: auditFilter, search: auditSearch }),
      ]);
      setSummary(dash);
      setHealth(healthData);
      setRoles(rolesRes.results);
      setUserRoles(userRolesRes.results);
      setOverrides(bgRes.results);
      setAuditLogs(logsRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load system admin console.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'system-admin') {
      loadAll();
    }
  }, [user?.role_slug, auditFilter]);

  if (!user || user.role_slug !== 'system-admin') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">System Admin Console</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">System Admin</strong> account to manage RBAC roles, staff access mappings, break-glass reviews, and audit logs.
        </p>
        <div className="mt-5 flex items-center gap-3">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to="/system-admin"
          >
            Go to System Admin Sign In
          </Link>
          <Link
            className="inline-flex items-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            to="/"
          >
            All Role Portals
          </Link>
        </div>
      </div>
    );
  }

  const handleCreateRole = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await accessControlApi.createRole({
        name: roleForm.name,
        description: roleForm.description,
        capabilities: { read: true, write: false },
      });
      setRoleForm({ name: '', description: '' });
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create role.');
    }
  };

  const handleAssignUserRole = async (e: FormEvent) => {
    e.preventDefault();
    if (!mappingForm.role) return;
    try {
      await accessControlApi.assignUserRole({
        user_identifier: mappingForm.user_identifier,
        role: Number(mappingForm.role),
        granted_by: mappingForm.granted_by || user.username,
      });
      setMappingForm({ user_identifier: '', role: '', granted_by: '' });
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign role.');
    }
  };

  const handleRevokeOverride = async (id: number) => {
    try {
      await accessControlApi.revokeBreakGlass(id);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke override.');
    }
  };

  const handleMarkReviewed = async (id: number) => {
    try {
      await accessControlApi.markBreakGlassReviewed(id);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark reviewed.');
    }
  };

  const metrics = summary?.metrics ?? {};
  const staffUsers = summary?.staff_users ?? [];
  const roleDistribution = summary?.role_distribution ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            System Administration & Security
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            {health?.hospital_name ?? 'OmniPulse General Hospital'} · Mode:{' '}
            <span className="font-medium text-slate-700">{health?.deployment_mode ?? 'local'}</span> · Signed in as{' '}
            <span className="font-medium text-slate-700">{user.full_name}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Staff Accounts</span>
            <Users size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.staff_accounts ?? 0}</div>
          <div className="mt-1 text-xs text-slate-500">{metrics.active_staff ?? 0} active</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>RBAC Roles</span>
            <KeyRound size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.rbac_roles ?? roles.length}</div>
          <div className="mt-1 text-xs text-slate-500">{roleDistribution.length} system roles in use</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Active Break-Glass</span>
            <ShieldAlert size={16} className="text-rose-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.active_break_glass ?? 0}</div>
          <div className="mt-1 text-xs text-slate-500">{overrides.length} total recorded</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Total Audit Logs</span>
            <FileSearch size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.audit_logs_total ?? auditLogs.length}</div>
          <div className="mt-1 text-xs text-slate-500">Local security events</div>
        </div>
      </div>

      {/* Database Overview & Role Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Hospital Database Records
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
              <div className="text-xs text-slate-500">Patients</div>
              <div className="text-xl font-bold text-slate-900">{metrics.total_patients ?? 0}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
              <div className="text-xs text-slate-500">Departments</div>
              <div className="text-xl font-bold text-slate-900">{metrics.total_departments ?? 0}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
              <div className="text-xs text-slate-500">Practitioners</div>
              <div className="text-xl font-bold text-slate-900">{metrics.total_practitioners ?? 0}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
              <div className="text-xs text-slate-500">Encounters</div>
              <div className="text-xl font-bold text-slate-900">{metrics.total_encounters ?? 0}</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Staff Accounts by Role
          </h3>
          <div className="flex flex-wrap gap-2">
            {roleDistribution.map((item) => (
              <div
                key={item.role}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              >
                <span className="font-semibold text-slate-700">{item.role}</span>
                <span className="rounded-full bg-teal-700 px-2 py-0.5 text-[11px] font-bold text-white">
                  {item.count}
                </span>
              </div>
            ))}
            {roleDistribution.length === 0 && (
              <span className="text-xs text-slate-500">No staff accounts found.</span>
            )}
          </div>
        </div>
      </div>

      {/* Staff Accounts Directory */}
      <section id="users" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Hospital Staff Accounts</h3>
          <span className="text-xs text-slate-500">{staffUsers.length} accounts</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Username</th>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {staffUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-800">{u.username}</td>
                  <td className="px-5 py-3 text-slate-700">
                    {`${u.first_name} ${u.last_name}`.trim() || '—'}
                  </td>
                  <td className="px-5 py-3"><Badge value={u.role} /></td>
                  <td className="px-5 py-3"><Badge value={u.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                  <td className="px-5 py-3 text-slate-500">{new Date(u.date_joined).toLocaleDateString()}</td>
                </tr>
              ))}
              {staffUsers.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-4 text-slate-500">No staff accounts found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* RBAC Roles & Staff Mappings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section id="roles" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">RBAC Roles</h3>
            <span className="text-xs text-slate-500">{roles.length} defined</span>
          </div>
          <form onSubmit={handleCreateRole} className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap gap-2">
            <input
              required
              placeholder="Role name (e.g. Lab Lead)"
              value={roleForm.name}
              onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
              className="flex-1 min-w-[140px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <input
              placeholder="Description"
              value={roleForm.description}
              onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
              className="flex-1 min-w-[140px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
            >
              + Add Role
            </button>
          </form>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Role</th>
                  <th className="px-4 py-2.5 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {roles.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{r.name}</td>
                    <td className="px-4 py-2.5 text-slate-600">{r.description || '—'}</td>
                  </tr>
                ))}
                {roles.length === 0 && (
                  <tr><td colSpan={2} className="px-4 py-4 text-slate-500">No custom RBAC roles yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section id="role-mappings" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Staff Role Mappings</h3>
            <span className="text-xs text-slate-500">{userRoles.length} mappings</span>
          </div>
          <form onSubmit={handleAssignUserRole} className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap gap-2">
            <input
              required
              placeholder="Username or Employee ID"
              value={mappingForm.user_identifier}
              onChange={(e) => setMappingForm({ ...mappingForm, user_identifier: e.target.value })}
              className="flex-1 min-w-[140px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              required
              value={mappingForm.role}
              onChange={(e) => setMappingForm({ ...mappingForm, role: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">Select Role</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
            >
              Assign
            </button>
          </form>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">User</th>
                  <th className="px-4 py-2.5 font-semibold">Role</th>
                  <th className="px-4 py-2.5 font-semibold">Granted By</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {userRoles.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{m.user_identifier}</td>
                    <td className="px-4 py-2.5 text-slate-600">{m.role_name}</td>
                    <td className="px-4 py-2.5 text-slate-500">{m.granted_by}</td>
                    <td className="px-4 py-2.5"><Badge value={m.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                  </tr>
                ))}
                {userRoles.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-4 text-slate-500">No role mappings assigned.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Break-Glass Overrides */}
      <section id="break-glass" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Emergency Break-Glass Overrides</h3>
          <span className="text-xs text-slate-500">{overrides.length} events</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Code</th>
                <th className="px-5 py-3 font-semibold">Clinician</th>
                <th className="px-5 py-3 font-semibold">Patient MRN</th>
                <th className="px-5 py-3 font-semibold">Reason</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Auditor</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {overrides.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-800">{o.override_code}</td>
                  <td className="px-5 py-3 text-slate-700">{o.practitioner_name}</td>
                  <td className="px-5 py-3 text-slate-600">{o.patient_mrn}</td>
                  <td className="px-5 py-3 text-slate-600">{o.emergency_reason}</td>
                  <td className="px-5 py-3"><Badge value={o.is_active ? 'ACTIVE' : 'REVOKED'} /></td>
                  <td className="px-5 py-3"><Badge value={o.reviewed_by_auditor ? 'COMPLETED' : 'PENDING'} /></td>
                  <td className="px-5 py-3 flex gap-2">
                    {o.is_active && (
                      <button
                        type="button"
                        onClick={() => handleRevokeOverride(o.id)}
                        className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
                    {!o.reviewed_by_auditor && (
                      <button
                        type="button"
                        onClick={() => handleMarkReviewed(o.id)}
                        className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Mark Reviewed
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {overrides.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-4 text-slate-500">No break-glass overrides recorded.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Local Audit Logs */}
      <section id="audit" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Local Security Audit Logs</h3>
          <div className="flex items-center gap-2">
            <input
              placeholder="Search actor, resource, MRN..."
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              value={auditFilter}
              onChange={(e) => setAuditFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Actions</option>
              <option value="READ">READ</option>
              <option value="CREATE">CREATE</option>
              <option value="UPDATE">UPDATE</option>
              <option value="DELETE">DELETE</option>
              <option value="BREAK_GLASS">BREAK_GLASS</option>
              <option value="EXPORT">EXPORT</option>
            </select>
            <button
              type="button"
              onClick={loadAll}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Filter
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Timestamp</th>
                <th className="px-5 py-3 font-semibold">Actor</th>
                <th className="px-5 py-3 font-semibold">Action</th>
                <th className="px-5 py-3 font-semibold">Resource</th>
                <th className="px-5 py-3 font-semibold">Patient MRN</th>
                <th className="px-5 py-3 font-semibold">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {auditLogs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 text-slate-500">{new Date(l.timestamp).toLocaleString()}</td>
                  <td className="px-5 py-3 font-medium text-slate-800">{l.actor_id} ({l.actor_role})</td>
                  <td className="px-5 py-3"><Badge value={l.action} /></td>
                  <td className="px-5 py-3 text-slate-600">{l.resource_type}:{l.resource_id}</td>
                  <td className="px-5 py-3 text-slate-600">{l.patient_mrn ?? '—'}</td>
                  <td className="px-5 py-3 text-slate-500">{l.ip_address ?? '—'}</td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-4 text-slate-500">No audit logs found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
