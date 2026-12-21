import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Edit3, Key, Power, RefreshCw, ShieldCheck, Trash2, UserPlus, Users, X } from 'lucide-react';
import { accessControlApi } from '../../api/accessControl';
import { departmentsApi } from '../../api/departments';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { Department, StaffAccount } from '../../types/hospital';

const STAFF_ROLES: Array<{ value: StaffAccount['role']; label: string }> = [
  { value: 'SYSTEM_ADMIN', label: 'System Admin' },
  { value: 'MEDICAL_SUPERINTENDENT', label: 'Medical Superintendent' },
  { value: 'MATRON', label: 'Matron' },
  { value: 'DOCTOR', label: 'Doctor' },
  { value: 'NURSE', label: 'Nurse' },
  { value: 'STUDENT_NURSE', label: 'Student Nurse' },
];

export function SystemAdminStaffAccountsPage() {
  const { user } = useAuth();
  const [staff, setStaff] = useState<StaffAccount[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [resetTarget, setResetTarget] = useState<StaffAccount | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [form, setForm] = useState({
    username: '',
    first_name: '',
    last_name: '',
    email: '',
    role: 'NURSE' as StaffAccount['role'],
    department: '',
    password: '',
    is_active: true,
    is_staff: false,
  });

  const loadData = async (targetPage = page) => {
    try {
      setError('');
      const isActiveParam =
        statusFilter === 'active' ? true : statusFilter === 'inactive' ? false : undefined;
      const [staffRes, deptRes] = await Promise.all([
        accessControlApi.listStaff({
          search: search || undefined,
          role: roleFilter || undefined,
          is_active: isActiveParam,
          page: targetPage,
        }),
        departmentsApi.list(),
      ]);
      setStaff(staffRes.results);
      setTotalCount(staffRes.count);
      setDepartments(deptRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load staff accounts.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'system-admin') {
      loadData(page);
    }
  }, [user?.role_slug, roleFilter, statusFilter, page]);

  if (!user || user.role_slug !== 'system-admin') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Staff Accounts</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">System Admin</strong> account to manage hospital staff accounts.
        </p>
        <div className="mt-5">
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

  const resetForm = () => {
    setEditingId(null);
    setForm({
      username: '',
      first_name: '',
      last_name: '',
      email: '',
      role: 'NURSE',
      department: '',
      password: '',
      is_active: true,
      is_staff: false,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setNotice('');
      const payload: Partial<StaffAccount> = {
        username: form.username.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        role: form.role,
        department: form.department ? Number(form.department) : null,
        is_active: form.is_active,
        is_staff: form.is_staff,
      };
      if (form.password) {
        payload.password = form.password;
      }

      if (editingId) {
        await accessControlApi.updateStaff(editingId, payload);
        setNotice(`Updated staff account "${payload.username}".`);
      } else {
        await accessControlApi.createStaff(payload);
        setNotice(`Created staff account "${payload.username}".`);
      }
      resetForm();
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save staff account.');
    }
  };

  const handleEdit = (account: StaffAccount) => {
    setEditingId(account.id);
    setForm({
      username: account.username,
      first_name: account.first_name,
      last_name: account.last_name,
      email: account.email,
      role: account.role,
      department: account.department ? String(account.department) : '',
      password: '',
      is_active: account.is_active,
      is_staff: account.is_staff,
    });
  };

  const handleToggleActive = async (account: StaffAccount) => {
    try {
      setError('');
      setNotice('');
      await accessControlApi.toggleStaffActive(account.id);
      setNotice(`${account.is_active ? 'Deactivated' : 'Activated'} "${account.username}".`);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update account status.');
    }
  };

  const handleDelete = async (account: StaffAccount) => {
    if (account.id === user.id) {
      setError('You cannot delete your own active admin account.');
      return;
    }
    try {
      setError('');
      setNotice('');
      await accessControlApi.deleteStaff(account.id);
      if (editingId === account.id) resetForm();
      setNotice(`Deleted staff account "${account.username}".`);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete staff account.');
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    try {
      setError('');
      setNotice('');
      const res = await accessControlApi.resetStaffPassword(resetTarget.id, newPassword);
      setNotice(res.detail);
      setResetTarget(null);
      setNewPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password.');
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / 10));
  const activeCount = staff.filter((s) => s.is_active).length;
  const inactiveCount = staff.length - activeCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Hospital Staff Accounts
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Create, edit, activate/deactivate, and reset credentials for hospital staff users
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadData(page)}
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
      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Matching Accounts</span>
            <Users size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{staff.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active</div>
          <div className="mt-2 text-3xl font-bold text-emerald-700">{activeCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Inactive</div>
          <div className="mt-2 text-3xl font-bold text-slate-700">{inactiveCount}</div>
        </div>
      </div>

      {/* Create / Edit Staff Account Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserPlus size={18} className="text-teal-700" />
            <h3 className="text-base font-semibold text-slate-900">
              {editingId ? 'Edit Staff Account' : 'Create Staff Account'}
            </h3>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <X size={14} /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Username *</label>
            <input
              required
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="e.g. dr.smith"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">First Name *</label>
            <input
              required
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Last Name *</label>
            <input
              required
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="staff@hospital.local"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Hospital Role *</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value as StaffAccount['role'] })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              {STAFF_ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Department</label>
            <select
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Unassigned / Hospital-wide</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {editingId ? 'New Password (optional)' : 'Initial Password *'}
            </label>
            <input
              type="password"
              required={!editingId}
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimum 6 characters"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div className="flex items-center gap-5 pt-5">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="h-4 w-4 accent-teal-700"
              />
              Active Account
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_staff}
                onChange={(e) => setForm({ ...form, is_staff: e.target.checked })}
                className="h-4 w-4 accent-teal-700"
              />
              Django Admin Access
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            <Check size={14} /> {editingId ? 'Save Changes' : 'Create Account'}
          </button>
        </div>
      </form>

      {/* Password Reset Inline Card */}
      {resetTarget && (
        <form onSubmit={handleResetPassword} className="bg-amber-50/70 rounded-xl border border-amber-200 p-5 flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[220px]">
            <label className="block text-xs font-semibold text-amber-900 mb-1">
              Reset Password for <strong>{resetTarget.username}</strong>
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new password (min 6 chars)"
              className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
          >
            Update Password
          </button>
          <button
            type="button"
            onClick={() => { setResetTarget(null); setNewPassword(''); }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Staff Accounts Directory Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Staff Directory ({totalCount})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search username, name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              value={roleFilter}
              onChange={(e) => { setPage(1); setRoleFilter(e.target.value); }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Roles</option>
              {STAFF_ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => { setPage(1); setStatusFilter(e.target.value as 'all' | 'active' | 'inactive'); }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
            <button
              type="button"
              onClick={() => { setPage(1); loadData(1); }}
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
                <th className="px-5 py-3 font-semibold">Username</th>
                <th className="px-5 py-3 font-semibold">Full Name</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Department</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {staff.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{s.username}</td>
                  <td className="px-5 py-3 text-slate-700">
                    <div>{`${s.first_name} ${s.last_name}`.trim() || '—'}</div>
                    {s.email && <div className="text-xs text-slate-400">{s.email}</div>}
                  </td>
                  <td className="px-5 py-3"><Badge value={s.role} /></td>
                  <td className="px-5 py-3 text-slate-600">{s.department_name ?? 'Hospital-wide'}</td>
                  <td className="px-5 py-3"><Badge value={s.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                  <td className="px-5 py-3 text-slate-500">{new Date(s.date_joined).toLocaleDateString()}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(s)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetTarget(s)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Key size={12} /> Password
                      </button>
                      {s.id !== user.id && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleActive(s)}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                          >
                            <Power size={12} /> {s.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(s)}
                            className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {staff.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-5 text-slate-500">No staff accounts found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong> · {totalCount} total accounts (10 per page)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

