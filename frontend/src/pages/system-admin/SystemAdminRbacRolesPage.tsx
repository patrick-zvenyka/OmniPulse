import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Edit3, KeyRound, Plus, RefreshCw, ShieldCheck, Trash2, UserPlus, X } from 'lucide-react';
import { accessControlApi } from '../../api/accessControl';
import { authApi, type RoleDashboardPayload } from '../../api/auth';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { Role, UserRoleMapping } from '../../types/hospital';

const CAPABILITY_DEFINITIONS: Array<{ key: string; label: string; group: string }> = [
  { key: 'patients_read', label: 'View Patients', group: 'Clinical' },
  { key: 'patients_write', label: 'Register / Edit Patients', group: 'Clinical' },
  { key: 'encounters_read', label: 'View Encounters', group: 'Clinical' },
  { key: 'encounters_write', label: 'Create / Chart Encounters', group: 'Clinical' },
  { key: 'vitals_write', label: 'Record Vital Signs', group: 'Clinical' },
  { key: 'diagnoses_write', label: 'Record ICD-11 Diagnoses', group: 'Clinical' },
  { key: 'prescribe_medication', label: 'Prescribe Medication', group: 'Pharmacy & Wards' },
  { key: 'dispense_medication', label: 'Dispense Medication', group: 'Pharmacy & Wards' },
  { key: 'ward_bed_manage', label: 'Manage Ward Beds', group: 'Pharmacy & Wards' },
  { key: 'mortality_certify', label: 'Certify Mortality', group: 'Governance' },
  { key: 'break_glass_initiate', label: 'Initiate Break-Glass', group: 'Governance' },
  { key: 'rbac_manage', label: 'Manage RBAC Roles', group: 'Governance' },
  { key: 'audit_logs_read', label: 'View Audit Logs', group: 'Governance' },
];

const DEFAULT_CAPABILITIES: Record<string, boolean> = Object.fromEntries(
  CAPABILITY_DEFINITIONS.map((c) => [c.key, false]),
);

const STANDARD_ROLE_TEMPLATES: Array<{ name: string; description: string; capabilities: Record<string, boolean> }> = [
  {
    name: 'System Admin',
    description: 'Full RBAC, break-glass review, and local audit log administration.',
    capabilities: { ...DEFAULT_CAPABILITIES, rbac_manage: true, audit_logs_read: true },
  },
  {
    name: 'Medical Superintendent',
    description: 'Executive clinical oversight, referrals, and mortality certification.',
    capabilities: {
      ...DEFAULT_CAPABILITIES,
      patients_read: true,
      encounters_read: true,
      mortality_certify: true,
      audit_logs_read: true,
    },
  },
  {
    name: 'Matron',
    description: 'Ward bed capacity, admissions, and nursing staff supervision.',
    capabilities: {
      ...DEFAULT_CAPABILITIES,
      patients_read: true,
      encounters_read: true,
      ward_bed_manage: true,
    },
  },
  {
    name: 'Doctor',
    description: 'Clinical encounters, diagnoses, prescribing, and emergency break-glass.',
    capabilities: {
      ...DEFAULT_CAPABILITIES,
      patients_read: true,
      patients_write: true,
      encounters_read: true,
      encounters_write: true,
      vitals_write: true,
      diagnoses_write: true,
      prescribe_medication: true,
      mortality_certify: true,
      break_glass_initiate: true,
    },
  },
  {
    name: 'Nurse',
    description: 'Inpatient care, vital signs recording, and ward bed assignment.',
    capabilities: {
      ...DEFAULT_CAPABILITIES,
      patients_read: true,
      encounters_read: true,
      vitals_write: true,
      ward_bed_manage: true,
    },
  },
  {
    name: 'Student Nurse',
    description: 'Supervised clinical rotation with read access and vitals logging.',
    capabilities: {
      ...DEFAULT_CAPABILITIES,
      patients_read: true,
      encounters_read: true,
      vitals_write: true,
    },
  },
];

export function SystemAdminRbacRolesPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<RoleDashboardPayload | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [mappings, setMappings] = useState<UserRoleMapping[]>([]);
  const [roleSearch, setRoleSearch] = useState('');
  const [mappingFilter, setMappingFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [editingRoleId, setEditingRoleId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [roleForm, setRoleForm] = useState<{
    name: string;
    description: string;
    capabilities: Record<string, boolean>;
  }>({
    name: '',
    description: '',
    capabilities: { ...DEFAULT_CAPABILITIES },
  });

  const [assignForm, setAssignForm] = useState({
    user_identifier: '',
    role: '',
    expires_at: '',
  });

  const loadData = async () => {
    try {
      setError('');
      const isActiveParam =
        mappingFilter === 'active' ? true : mappingFilter === 'inactive' ? false : undefined;
      const [dash, rolesRes, mappingsRes] = await Promise.all([
        authApi.getDashboard('system-admin'),
        accessControlApi.listRoles({ search: roleSearch }),
        accessControlApi.listUserRoles({ is_active: isActiveParam }),
      ]);
      setSummary(dash);
      setRoles(rolesRes.results);
      setMappings(mappingsRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load RBAC roles.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'system-admin') {
      loadData();
    }
  }, [user?.role_slug, mappingFilter]);

  if (!user || user.role_slug !== 'system-admin') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">RBAC Roles Management</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">System Admin</strong> account to manage RBAC roles and permissions.
        </p>
        <div className="mt-5 flex items-center gap-3">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to="/system-admin"
          >
            Go to System Admin Sign In
          </Link>
        </div>
      </div>
    );
  }

  const resetRoleForm = () => {
    setEditingRoleId(null);
    setRoleForm({ name: '', description: '', capabilities: { ...DEFAULT_CAPABILITIES } });
  };

  const handleSaveRole = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setNotice('');
      if (editingRoleId) {
        await accessControlApi.updateRole(editingRoleId, roleForm);
        setNotice(`Updated role "${roleForm.name}".`);
      } else {
        await accessControlApi.createRole(roleForm);
        setNotice(`Created role "${roleForm.name}".`);
      }
      resetRoleForm();
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save role.');
    }
  };

  const handleEditRole = (role: Role) => {
    setEditingRoleId(role.id);
    setRoleForm({
      name: role.name,
      description: role.description,
      capabilities: { ...DEFAULT_CAPABILITIES, ...role.capabilities },
    });
  };

  const handleDeleteRole = async (role: Role) => {
    try {
      setError('');
      setNotice('');
      await accessControlApi.deleteRole(role.id);
      if (editingRoleId === role.id) resetRoleForm();
      setNotice(`Deleted role "${role.name}".`);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete role.');
    }
  };

  const handleSeedStandardRoles = async () => {
    try {
      setError('');
      setNotice('');
      const existingNames = new Set(roles.map((r) => r.name.toLowerCase()));
      let createdCount = 0;
      for (const tpl of STANDARD_ROLE_TEMPLATES) {
        if (!existingNames.has(tpl.name.toLowerCase())) {
          await accessControlApi.createRole(tpl);
          createdCount += 1;
        }
      }
      setNotice(
        createdCount > 0
          ? `Added ${createdCount} standard hospital RBAC role(s).`
          : 'All standard hospital RBAC roles already exist.',
      );
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to seed standard roles.');
    }
  };

  const handleAssignMapping = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignForm.role) return;
    try {
      setError('');
      setNotice('');
      await accessControlApi.assignUserRole({
        user_identifier: assignForm.user_identifier.trim(),
        role: Number(assignForm.role),
        granted_by: user.username,
        expires_at: assignForm.expires_at ? new Date(assignForm.expires_at).toISOString() : null,
      });
      setAssignForm({ user_identifier: '', role: '', expires_at: '' });
      setNotice('Assigned role to staff user.');
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign role.');
    }
  };

  const handleToggleMapping = async (m: UserRoleMapping) => {
    try {
      await accessControlApi.updateUserRole(m.id, { is_active: !m.is_active });
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update mapping.');
    }
  };

  const handleDeleteMapping = async (id: number) => {
    try {
      await accessControlApi.deleteUserRole(id);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove mapping.');
    }
  };

  const toggleCapability = (key: string) => {
    setRoleForm((prev) => ({
      ...prev,
      capabilities: { ...prev.capabilities, [key]: !prev.capabilities[key] },
    }));
  };

  const roleDistribution = summary?.role_distribution ?? [];
  const staffUsers = summary?.staff_users ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            RBAC Roles & Permissions
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Create roles, configure capability matrices, and manage staff role assignments
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSeedStandardRoles}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            <Plus size={14} /> Seed Standard Roles
          </button>
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      {/* System Role Distribution */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Active System Roles (HospitalUser)
          </h3>
          <span className="text-xs text-slate-500">{staffUsers.length} total staff accounts</span>
        </div>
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
        </div>
      </div>

      {/* Create / Edit Role & Capabilities Matrix */}
      <form onSubmit={handleSaveRole} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound size={18} className="text-teal-700" />
            <h3 className="text-base font-semibold text-slate-900">
              {editingRoleId ? 'Edit RBAC Role' : 'Create RBAC Role'}
            </h3>
          </div>
          {editingRoleId && (
            <button
              type="button"
              onClick={resetRoleForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <X size={14} /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Role Name *</label>
            <input
              required
              value={roleForm.name}
              onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
              placeholder="e.g. Ward Pharmacist"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
            <input
              value={roleForm.description}
              onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
              placeholder="Scope of permissions for this role"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
            Capabilities Matrix
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {CAPABILITY_DEFINITIONS.map((cap) => {
              const checked = Boolean(roleForm.capabilities[cap.key]);
              return (
                <label
                  key={cap.key}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'border-teal-500 bg-teal-50/70 text-teal-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="font-semibold">{cap.label}</div>
                    <div className="text-[11px] text-slate-500">{cap.group}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCapability(cap.key)}
                    className="h-4 w-4 accent-teal-700"
                  />
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            <Check size={14} /> {editingRoleId ? 'Save Changes' : 'Create Role'}
          </button>
        </div>
      </form>

      {/* Defined RBAC Roles Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Defined RBAC Roles ({roles.length})</h3>
          <div className="flex items-center gap-2">
            <input
              placeholder="Search role name..."
              value={roleSearch}
              onChange={(e) => setRoleSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={loadData}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Search
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Description</th>
                <th className="px-5 py-3 font-semibold">Granted Capabilities</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {roles.map((r) => {
                const enabledCaps = Object.entries(r.capabilities || {})
                  .filter(([, v]) => Boolean(v))
                  .map(([k]) => k);
                return (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-slate-900">{r.name}</td>
                    <td className="px-5 py-3 text-slate-600">{r.description || '—'}</td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {enabledCaps.length > 0 ? (
                          enabledCaps.map((k) => (
                            <span
                              key={k}
                              className="inline-flex rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-800 ring-1 ring-teal-200"
                            >
                              {k}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">None</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditRole(r)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRole(r)}
                          className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {roles.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-5 text-sm text-slate-500">
                    No RBAC roles defined yet. Use "Seed Standard Roles" or create one above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Staff User Role Mappings */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <UserPlus size={16} className="text-teal-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              User Role Mappings ({mappings.length})
            </h3>
          </div>
          <select
            value={mappingFilter}
            onChange={(e) => setMappingFilter(e.target.value as 'all' | 'active' | 'inactive')}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          >
            <option value="all">All Mappings</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>

        <form onSubmit={handleAssignMapping} className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap gap-2">
          <input
            required
            list="staff-usernames"
            placeholder="Staff username or employee ID"
            value={assignForm.user_identifier}
            onChange={(e) => setAssignForm({ ...assignForm, user_identifier: e.target.value })}
            className="flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          />
          <datalist id="staff-usernames">
            {staffUsers.map((u) => (
              <option key={u.id} value={u.username}>
                {u.first_name} {u.last_name} ({u.role})
              </option>
            ))}
          </datalist>

          <select
            required
            value={assignForm.role}
            onChange={(e) => setAssignForm({ ...assignForm, role: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          >
            <option value="">Select RBAC Role</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>

          <input
            type="datetime-local"
            title="Optional expiration"
            value={assignForm.expires_at}
            onChange={(e) => setAssignForm({ ...assignForm, expires_at: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          />

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
          >
            Assign Role
          </button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">User</th>
                <th className="px-5 py-3 font-semibold">Assigned Role</th>
                <th className="px-5 py-3 font-semibold">Granted By</th>
                <th className="px-5 py-3 font-semibold">Expires</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {mappings.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-800">{m.user_identifier}</td>
                  <td className="px-5 py-3 text-slate-700">{m.role_name}</td>
                  <td className="px-5 py-3 text-slate-500">{m.granted_by}</td>
                  <td className="px-5 py-3 text-slate-500">
                    {m.expires_at ? new Date(m.expires_at).toLocaleString() : 'Never'}
                  </td>
                  <td className="px-5 py-3"><Badge value={m.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                  <td className="px-5 py-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleMapping(m)}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {m.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMapping(m.id)}
                      className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
              {mappings.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-4 text-slate-500">No user role mappings found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

