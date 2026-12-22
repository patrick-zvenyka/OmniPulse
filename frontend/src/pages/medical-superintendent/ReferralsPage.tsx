import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, GitPullRequest, Plus, RefreshCw, UserCog, XCircle } from 'lucide-react';
import { departmentsApi } from '../../api/departments';
import { encountersApi } from '../../api/encounters';
import { practitionersApi } from '../../api/practitioners';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { Department, Encounter, Practitioner, Referral } from '../../types/hospital';

export function ReferralsPage() {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [selected, setSelected] = useState<Referral | null>(null);
  const [transferMode, setTransferMode] = useState<'internal' | 'external'>('internal');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [form, setForm] = useState({
    referral_number: '',
    encounter: '',
    referring_practitioner: '',
    target_department: '',
    external_facility_name: '',
    target_specialty: '',
    priority: 'ROUTINE' as Referral['priority'],
    reason: '',
  });

  const loadAll = async () => {
    try {
      setError('');
      const [refsRes, deptsRes, encsRes, practRes] = await Promise.all([
        encountersApi.listReferrals({
          search: search || undefined,
          status: statusFilter || undefined,
          priority: priorityFilter || undefined,
        }),
        departmentsApi.list(),
        encountersApi.list(),
        practitionersApi.list({ status: 'ACTIVE' }),
      ]);
      setReferrals(refsRes.results);
      setTotalCount(refsRes.count);
      setDepartments(deptsRes.results);
      setEncounters(encsRes.results);
      setPractitioners(practRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load referrals.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'medical-superintendent') {
      loadAll();
    }
  }, [user?.role_slug, statusFilter, priorityFilter]);

  if (!user || user.role_slug !== 'medical-superintendent') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <UserCog size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Clinical Referrals</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">Medical Superintendent</strong> account to review and manage intra-hospital and external referrals.
        </p>
        <div className="mt-5">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to="/medical-superintendent"
          >
            Go to Medical Superintendent Sign In
          </Link>
        </div>
      </div>
    );
  }

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setNotice('');
      await encountersApi.createReferral({
        referral_number: form.referral_number.trim(),
        encounter: Number(form.encounter),
        referring_practitioner: form.referring_practitioner ? Number(form.referring_practitioner) : null,
        target_department: transferMode === 'internal' && form.target_department ? Number(form.target_department) : null,
        external_facility_name: transferMode === 'external' ? form.external_facility_name.trim() : '',
        target_specialty: form.target_specialty.trim(),
        priority: form.priority,
        reason: form.reason.trim(),
      });
      setForm({
        referral_number: '',
        encounter: '',
        referring_practitioner: '',
        target_department: '',
        external_facility_name: '',
        target_specialty: '',
        priority: 'ROUTINE',
        reason: '',
      });
      setNotice('Referral created.');
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create referral.');
    }
  };

  const handleStatusUpdate = async (ref: Referral, nextStatus: Referral['status']) => {
    try {
      setError('');
      setNotice('');
      const updated = await encountersApi.updateReferralStatus(ref.id, nextStatus);
      if (selected?.id === ref.id) setSelected(updated);
      setNotice(`Referral #${ref.referral_number} marked ${nextStatus}.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update referral status.');
    }
  };

  const pendingCount = referrals.filter((r) => r.status === 'PENDING').length;
  const emergencyCount = referrals.filter((r) => r.priority === 'EMERGENCY').length;
  const completedOrAccepted = referrals.filter((r) => r.status === 'ACCEPTED' || r.status === 'COMPLETED').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Clinical Referrals & Transfers
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Oversee intra-hospital department referrals and external specialist transfers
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
            <span>Total Referrals</span>
            <GitPullRequest size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{totalCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Review</div>
          <div className="mt-2 text-3xl font-bold text-amber-600">{pendingCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Emergency Priority</div>
          <div className="mt-2 text-3xl font-bold text-rose-600">{emergencyCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Accepted / Completed</div>
          <div className="mt-2 text-3xl font-bold text-emerald-700">{completedOrAccepted}</div>
        </div>
      </div>

      {/* Create Referral Form */}
      <form onSubmit={handleCreate} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Plus size={18} className="text-teal-700" />
            <h3 className="text-base font-semibold text-slate-900">Initiate Referral</h3>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setTransferMode('internal')}
              className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer ${
                transferMode === 'internal'
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              Internal Department
            </button>
            <button
              type="button"
              onClick={() => setTransferMode('external')}
              className={`rounded-lg px-3 py-1.5 font-medium cursor-pointer ${
                transferMode === 'external'
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              External Facility
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Referral # *</label>
            <input
              required
              value={form.referral_number}
              onChange={(e) => setForm({ ...form, referral_number: e.target.value })}
              placeholder="REF-2026-001"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Encounter *</label>
            <select
              required
              value={form.encounter}
              onChange={(e) => setForm({ ...form, encounter: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Select Encounter</option>
              {encounters.map((enc) => (
                <option key={enc.id} value={enc.id}>
                  {enc.encounter_number} — {enc.patient_name} ({enc.patient_mrn})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Referring Clinician</label>
            <select
              value={form.referring_practitioner}
              onChange={(e) => setForm({ ...form, referring_practitioner: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Optional</option>
              {practitioners.map((p) => (
                <option key={p.id} value={p.id}>
                  Dr. {p.first_name} {p.last_name} ({p.primary_specialty})
                </option>
              ))}
            </select>
          </div>

          {transferMode === 'internal' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Target Department *</label>
              <select
                required
                value={form.target_department}
                onChange={(e) => setForm({ ...form, target_department: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">External Facility Name *</label>
              <input
                required
                value={form.external_facility_name}
                onChange={(e) => setForm({ ...form, external_facility_name: e.target.value })}
                placeholder="e.g. Regional Cardiac Center"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Target Specialty *</label>
            <input
              required
              value={form.target_specialty}
              onChange={(e) => setForm({ ...form, target_specialty: e.target.value })}
              placeholder="e.g. Cardiology"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Priority *</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as Referral['priority'] })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="ROUTINE">Routine</option>
              <option value="URGENT">Urgent</option>
              <option value="EMERGENCY">Emergency</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Clinical Reason *</label>
          <textarea
            required
            rows={2}
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="Summarize clinical indication for referral or transfer"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            Create Referral
          </button>
        </div>
      </form>

      {/* Selected Referral Reason Detail */}
      {selected && (
        <div className="bg-white rounded-xl border border-teal-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Referral #{selected.referral_number} — {selected.target_specialty}
            </h3>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
          </div>
          <p className="text-xs text-slate-500">
            Target: <strong className="text-slate-700">{selected.target_department_name || selected.external_facility_name}</strong> · Created:{' '}
            {new Date(selected.created_at).toLocaleString()}
          </p>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-sm text-slate-700">
            {selected.reason}
          </div>
        </div>
      )}

      {/* Referrals Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Referrals Queue ({totalCount})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search referral #, specialty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="COMPLETED">Completed</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Priorities</option>
              <option value="EMERGENCY">Emergency</option>
              <option value="URGENT">Urgent</option>
              <option value="ROUTINE">Routine</option>
            </select>
            <button
              type="button"
              onClick={loadAll}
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
                <th className="px-5 py-3 font-semibold">Referral #</th>
                <th className="px-5 py-3 font-semibold">Destination</th>
                <th className="px-5 py-3 font-semibold">Specialty</th>
                <th className="px-5 py-3 font-semibold">Priority</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Created</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {referrals.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{r.referral_number}</td>
                  <td className="px-5 py-3 text-slate-700">
                    {r.target_department_name || r.external_facility_name || '—'}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{r.target_specialty}</td>
                  <td className="px-5 py-3"><Badge value={r.priority} /></td>
                  <td className="px-5 py-3"><Badge value={r.status} /></td>
                  <td className="px-5 py-3 text-slate-500">{new Date(r.created_at).toLocaleDateString()}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(r)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye size={12} /> Details
                      </button>
                      {r.status === 'PENDING' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(r, 'ACCEPTED')}
                            className="inline-flex items-center gap-1 rounded-md bg-teal-700 px-2 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                          >
                            <CheckCircle2 size={12} /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(r, 'REJECTED')}
                            className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                          >
                            <XCircle size={12} /> Reject
                          </button>
                        </>
                      )}
                      {r.status === 'ACCEPTED' && (
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(r, 'COMPLETED')}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {referrals.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-5 text-slate-500">No referrals found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

