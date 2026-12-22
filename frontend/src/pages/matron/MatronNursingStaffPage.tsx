import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, GraduationCap, HeartPulse, Plus, RefreshCw, Stethoscope, Users } from 'lucide-react';
import { authApi, type RoleDashboardPayload } from '../../api/auth';
import { departmentsApi } from '../../api/departments';
import { practitionersApi } from '../../api/practitioners';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { ClinicalRoleAssignment, Department, Practitioner } from '../../types/hospital';

export function MatronNursingStaffPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<RoleDashboardPayload | null>(null);
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [roster, setRoster] = useState<ClinicalRoleAssignment[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [wardFilter, setWardFilter] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [assignForm, setAssignForm] = useState({
    practitioner: '',
    department: '',
    role_title: 'Ward Nurse',
    start_date: new Date().toISOString().slice(0, 10),
  });

  const loadAll = async () => {
    try {
      setError('');
      const [dash, practRes, rosterRes, deptRes] = await Promise.all([
        authApi.getDashboard('matron'),
        practitionersApi.list({ status: 'ACTIVE' }),
        practitionersApi.listRoster(wardFilter ? Number(wardFilter) : undefined),
        departmentsApi.list(),
      ]);
      setSummary(dash);
      setPractitioners(practRes.results);
      setRoster(rosterRes.results);
      setDepartments(deptRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load nursing staff.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'matron') {
      loadAll();
    }
  }, [user?.role_slug, wardFilter]);

  if (!user || user.role_slug !== 'matron') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <ClipboardList size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Nursing Staff</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">Matron</strong> account to view nursing staff accounts and manage ward assignments.
        </p>
        <div className="mt-5">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to="/matron"
          >
            Go to Matron Sign In
          </Link>
        </div>
      </div>
    );
  }

  const handleAssignWard = async (e: FormEvent) => {
    e.preventDefault();
    if (!assignForm.practitioner || !assignForm.department) return;
    try {
      setError('');
      setNotice('');
      await practitionersApi.assignRole(Number(assignForm.practitioner), {
        department: Number(assignForm.department),
        role_title: assignForm.role_title.trim(),
        start_date: assignForm.start_date,
        is_active: true,
      });
      setNotice('Ward role assignment saved.');
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign nursing role.');
    }
  };

  const nursingStaff = (summary?.nursing_staff ?? []).filter((n) => {
    if (roleFilter && n.role !== roleFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const full = `${n.username} ${n.first_name} ${n.last_name} ${n.department__name ?? ''}`.toLowerCase();
      if (!full.includes(q)) return false;
    }
    return true;
  });

  const allNursing = summary?.nursing_staff ?? [];
  const nursesCount = allNursing.filter((n) => n.role === 'NURSE').length;
  const studentNursesCount = allNursing.filter((n) => n.role === 'STUDENT_NURSE').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Nursing Staff & Ward Rosters
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Supervise nurses, student nurses, and active clinical ward assignments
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
      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Total Nursing Staff</span>
            <Users size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{allNursing.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Registered Nurses</span>
            <HeartPulse size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{nursesCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Student Nurses</span>
            <GraduationCap size={16} className="text-sky-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{studentNursesCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Active Ward Assignments</span>
            <Stethoscope size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{roster.length}</div>
        </div>
      </div>

      {/* Nursing Accounts Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Nursing Staff Directory ({nursingStaff.length})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search name, username, ward..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Nursing Roles</option>
              <option value="MATRON">Matron</option>
              <option value="NURSE">Registered Nurse</option>
              <option value="STUDENT_NURSE">Student Nurse</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Username</th>
                <th className="px-5 py-3 font-semibold">Full Name</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Assigned Ward</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {nursingStaff.map((n) => (
                <tr key={n.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{n.username}</td>
                  <td className="px-5 py-3 text-slate-700">{`${n.first_name} ${n.last_name}`.trim() || '—'}</td>
                  <td className="px-5 py-3"><Badge value={n.role} /></td>
                  <td className="px-5 py-3 text-slate-600">{n.department__name ?? 'Hospital-wide'}</td>
                  <td className="px-5 py-3"><Badge value={n.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                </tr>
              ))}
              {nursingStaff.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-5 text-slate-500">No matching nursing staff found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Assign Practitioner to Ward */}
      <form onSubmit={handleAssignWard} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Plus size={18} className="text-teal-700" />
          <h3 className="text-base font-semibold text-slate-900">Assign Clinician to Ward Roster</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Clinician *</label>
            <select
              required
              value={assignForm.practitioner}
              onChange={(e) => setAssignForm({ ...assignForm, practitioner: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="">Select Clinician</option>
              {practitioners.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.first_name} {p.last_name} ({p.primary_specialty})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Ward / Department *</label>
            <select
              required
              value={assignForm.department}
              onChange={(e) => setAssignForm({ ...assignForm, department: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            >
              <option value="">Select Ward</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Role Title *</label>
            <input
              required
              value={assignForm.role_title}
              onChange={(e) => setAssignForm({ ...assignForm, role_title: e.target.value })}
              placeholder="e.g. Ward Charge Nurse"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Start Date *</label>
            <input
              required
              type="date"
              value={assignForm.start_date}
              onChange={(e) => setAssignForm({ ...assignForm, start_date: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            Assign to Ward
          </button>
        </div>
      </form>

      {/* Active Ward Roster Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Active Ward Roster ({roster.length})</h3>
          <select
            value={wardFilter}
            onChange={(e) => setWardFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          >
            <option value="">All Wards</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Ward</th>
                <th className="px-5 py-3 font-semibold">Role Title</th>
                <th className="px-5 py-3 font-semibold">Practitioner ID</th>
                <th className="px-5 py-3 font-semibold">Start Date</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {roster.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">
                    {r.department_name} ({r.department_code})
                  </td>
                  <td className="px-5 py-3 text-slate-700">{r.role_title}</td>
                  <td className="px-5 py-3 text-slate-600">#{r.practitioner}</td>
                  <td className="px-5 py-3 text-slate-500">{r.start_date}</td>
                  <td className="px-5 py-3"><Badge value={r.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                </tr>
              ))}
              {roster.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-5 text-slate-500">No active ward roster assignments found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

