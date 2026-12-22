import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BedDouble,
  Building2,
  CheckCircle2,
  FileHeart,
  GitPullRequest,
  RefreshCw,
  Stethoscope,
  UserCog,
  Users,
  XCircle,
} from 'lucide-react';
import { authApi, type RoleDashboardPayload } from '../../api/auth';
import { departmentsApi } from '../../api/departments';
import { encountersApi } from '../../api/encounters';
import { mortalityApi } from '../../api/mortality';
import { practitionersApi } from '../../api/practitioners';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { DeathRegistration, Department, Practitioner, Referral } from '../../types/hospital';

export function MedicalSuperintendentDashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<RoleDashboardPayload | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [referralFilter, setReferralFilter] = useState('');
  const [deaths, setDeaths] = useState<DeathRegistration[]>([]);
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadAll = async () => {
    try {
      setError('');
      const [dash, deptsRes, refsRes, deathsRes, practRes] = await Promise.all([
        authApi.getDashboard('medical-superintendent'),
        departmentsApi.list(),
        encountersApi.listReferrals({ status: referralFilter || undefined }),
        mortalityApi.list(),
        practitionersApi.list({ status: 'ACTIVE' }),
      ]);
      setSummary(dash);
      setDepartments(deptsRes.results);
      setReferrals(refsRes.results);
      setDeaths(deathsRes.results);
      setPractitioners(practRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Medical Superintendent dashboard.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'medical-superintendent') {
      loadAll();
    }
  }, [user?.role_slug, referralFilter]);

  if (!user || user.role_slug !== 'medical-superintendent') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <UserCog size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Medical Superintendent Console</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">Medical Superintendent</strong> account to access hospital-wide clinical governance, capacity, referrals, and mortality oversight.
        </p>
        <div className="mt-5 flex items-center gap-3">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to="/medical-superintendent"
          >
            Go to Medical Superintendent Sign In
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

  const handleReferralAction = async (ref: Referral, nextStatus: Referral['status']) => {
    try {
      setError('');
      setNotice('');
      await encountersApi.updateReferralStatus(ref.id, nextStatus);
      setNotice(`Referral #${ref.referral_number} marked ${nextStatus}.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update referral.');
    }
  };

  const handleCertifyDeath = async (reg: DeathRegistration) => {
    try {
      setError('');
      setNotice('');
      await mortalityApi.certify(reg.id);
      setNotice(`Death registration #${reg.registration_number} certified.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to certify death registration.');
    }
  };

  const metrics = summary?.metrics ?? {};
  const bedCapacity = metrics.bed_capacity ?? 0;
  const bedsOccupied = metrics.beds_occupied ?? 0;
  const occupancyPct = bedCapacity > 0 ? Math.round((bedsOccupied / bedCapacity) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Medical Superintendent Executive Dashboard
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Clinical governance, hospital bed capacity, specialist referrals, and mortality oversight · Signed in as{' '}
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
      {notice && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Total Patients</span>
            <Users size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.total_patients ?? 0}</div>
          <div className="mt-1 text-xs text-slate-500">{metrics.admitted_patients ?? 0} currently admitted</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Active Encounters</span>
            <Activity size={16} className="text-sky-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.active_encounters ?? 0}</div>
          <div className="mt-1 text-xs text-slate-500">In-progress visits & admissions</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Active Clinicians</span>
            <Stethoscope size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.practitioners_active ?? 0}</div>
          <div className="mt-1 text-xs text-slate-500">Credentialed hospital staff</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Bed Occupancy</span>
            <BedDouble size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{occupancyPct}%</div>
          <div className="mt-1 text-xs text-slate-500">
            {metrics.beds_available ?? 0} available / {bedCapacity} total
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Mortality Drafts</span>
            <FileHeart size={16} className="text-rose-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.mortality_drafts ?? 0}</div>
          <div className="mt-1 text-xs text-slate-500">{metrics.certified_deaths ?? 0} certified</div>
        </div>
      </div>

      {/* Hospital Capacity by Department */}
      <section id="capacity" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 size={16} className="text-teal-700" />
            <h3 className="text-sm font-semibold text-slate-900">Hospital Capacity by Department ({departments.length})</h3>
          </div>
          <span className="text-xs text-slate-500">{practitioners.length} active clinicians</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Code</th>
                <th className="px-5 py-3 font-semibold">Department / Ward</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Wing / Floor</th>
                <th className="px-5 py-3 font-semibold">Occupancy</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {departments.map((d) => {
                const occupied = Math.max(0, d.bed_capacity - d.available_beds);
                const pct = d.bed_capacity > 0 ? Math.round((occupied / d.bed_capacity) * 100) : 0;
                return (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-semibold text-slate-900">{d.code}</td>
                    <td className="px-5 py-3 text-slate-800">{d.name}</td>
                    <td className="px-5 py-3 text-slate-600">{d.department_type}</td>
                    <td className="px-5 py-3 text-slate-500">
                      {[d.building_wing, d.floor].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="px-5 py-3 min-w-[180px]">
                      <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                        <span>{occupied} / {d.bed_capacity} occupied</span>
                        <span className="font-semibold">{pct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-teal-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td className="px-5 py-3"><Badge value={d.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                  </tr>
                );
              })}
              {departments.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-5 text-slate-500">No departments or wards registered yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Referrals Oversight */}
      <section id="referrals" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GitPullRequest size={16} className="text-teal-700" />
            <h3 className="text-sm font-semibold text-slate-900">Clinical Referrals ({referrals.length})</h3>
          </div>
          <select
            value={referralFilter}
            onChange={(e) => setReferralFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="COMPLETED">Completed</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Referral #</th>
                <th className="px-5 py-3 font-semibold">Target</th>
                <th className="px-5 py-3 font-semibold">Specialty</th>
                <th className="px-5 py-3 font-semibold">Priority</th>
                <th className="px-5 py-3 font-semibold">Status</th>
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
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-1.5">
                      {r.status === 'PENDING' && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleReferralAction(r, 'ACCEPTED')}
                            className="inline-flex items-center gap-1 rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                          >
                            <CheckCircle2 size={12} /> Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReferralAction(r, 'REJECTED')}
                            className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                          >
                            <XCircle size={12} /> Reject
                          </button>
                        </>
                      )}
                      {r.status === 'ACCEPTED' && (
                        <button
                          type="button"
                          onClick={() => handleReferralAction(r, 'COMPLETED')}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {referrals.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-5 text-slate-500">No referrals recorded.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mortality Oversight */}
      <section id="mortality" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileHeart size={16} className="text-rose-600" />
            <h3 className="text-sm font-semibold text-slate-900">Mortality Oversight ({deaths.length})</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Registration #</th>
                <th className="px-5 py-3 font-semibold">Patient MRN</th>
                <th className="px-5 py-3 font-semibold">Date of Death</th>
                <th className="px-5 py-3 font-semibold">Place</th>
                <th className="px-5 py-3 font-semibold">Certifying Clinician</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {deaths.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{d.registration_number}</td>
                  <td className="px-5 py-3 text-slate-700">{d.patient_mrn}</td>
                  <td className="px-5 py-3 text-slate-500">{new Date(d.date_of_death).toLocaleString()}</td>
                  <td className="px-5 py-3 text-slate-600">{d.place_of_death_type}</td>
                  <td className="px-5 py-3 text-slate-600">{d.certifying_practitioner_name ?? 'Unassigned'}</td>
                  <td className="px-5 py-3"><Badge value={d.status} /></td>
                  <td className="px-5 py-3">
                    {d.status === 'DRAFT' && (
                      <button
                        type="button"
                        onClick={() => handleCertifyDeath(d)}
                        className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                      >
                        Certify
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {deaths.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-5 text-slate-500">No mortality registrations recorded.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
