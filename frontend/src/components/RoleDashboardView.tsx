import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi, HOSPITAL_ROLES, type RoleDashboardPayload, type RoleSlug } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { Badge } from './Badge';

export function RoleDashboardPage({ roleSlug }: { roleSlug: RoleSlug }) {
  const meta = HOSPITAL_ROLES.find((r) => r.slug === roleSlug)!;
  const { user } = useAuth();
  const [data, setData] = useState<RoleDashboardPayload | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setData(null);
    authApi
      .getDashboard(roleSlug)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load dashboard.'));
  }, [roleSlug, user?.role_slug]);

  if (!user || user.role_slug !== roleSlug) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <h2 className="text-lg font-bold text-slate-900">{meta.label} Dashboard</h2>
        <p className="mt-1 text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">{meta.label}</strong> account to view this role dashboard.
        </p>
        <div className="mt-5 flex items-center gap-3">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to={`/${roleSlug}`}
          >
            Go to {meta.label} Sign In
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {data?.title ?? `${meta.label} Dashboard`}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Signed in as <span className="font-medium text-slate-700">{user.full_name}</span> ({user.role_label})
          </p>
        </div>
        <Badge value={user.role} />
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(data.metrics).map(([key, val]) => (
              <div key={key} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {key.replace(/_/g, ' ')}
                </div>
                <div className="mt-2 text-3xl font-bold text-slate-900">{val}</div>
              </div>
            ))}
          </div>

          {data.recent_audit_logs && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">Recent Audit Events</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Actor</th>
                      <th className="px-5 py-3 font-semibold">Action</th>
                      <th className="px-5 py-3 font-semibold">Resource</th>
                      <th className="px-5 py-3 font-semibold">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {data.recent_audit_logs.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-medium text-slate-800">{l.actor_id}</td>
                        <td className="px-5 py-3"><Badge value={l.action} /></td>
                        <td className="px-5 py-3 text-slate-600">{l.resource_type}</td>
                        <td className="px-5 py-3 text-slate-500">{new Date(l.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.pending_referrals && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">Pending Referrals</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Referral #</th>
                      <th className="px-5 py-3 font-semibold">Specialty</th>
                      <th className="px-5 py-3 font-semibold">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {data.pending_referrals.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-medium text-slate-800">{r.referral_number}</td>
                        <td className="px-5 py-3 text-slate-600">{r.target_specialty}</td>
                        <td className="px-5 py-3"><Badge value={r.priority} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.wards && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">Ward Bed Summary</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Code</th>
                      <th className="px-5 py-3 font-semibold">Ward</th>
                      <th className="px-5 py-3 font-semibold">Available / Capacity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {data.wards.map((w) => (
                      <tr key={w.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-medium text-slate-800">{w.code}</td>
                        <td className="px-5 py-3 text-slate-600">{w.name}</td>
                        <td className="px-5 py-3 font-semibold text-slate-800">{w.available_beds} / {w.bed_capacity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.active_encounters && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">Active Encounters</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Encounter #</th>
                      <th className="px-5 py-3 font-semibold">Type</th>
                      <th className="px-5 py-3 font-semibold">MRN</th>
                      <th className="px-5 py-3 font-semibold">Department</th>
                      <th className="px-5 py-3 font-semibold">Complaint</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {data.active_encounters.map((e) => (
                      <tr key={e.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-medium text-slate-800">{e.encounter_number}</td>
                        <td className="px-5 py-3 text-slate-600">{e.encounter_type}</td>
                        <td className="px-5 py-3 text-slate-600">{e.patient__mrn}</td>
                        <td className="px-5 py-3 text-slate-600">{e.department__name}</td>
                        <td className="px-5 py-3 text-slate-600">{e.chief_complaint}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.recent_vitals && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">Recent Vital Signs</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Encounter #</th>
                      <th className="px-5 py-3 font-semibold">MRN</th>
                      <th className="px-5 py-3 font-semibold">Temp (°C)</th>
                      <th className="px-5 py-3 font-semibold">BP</th>
                      <th className="px-5 py-3 font-semibold">SpO2 (%)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {data.recent_vitals.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-medium text-slate-800">{v.encounter__encounter_number}</td>
                        <td className="px-5 py-3 text-slate-600">{v.encounter__patient__mrn}</td>
                        <td className="px-5 py-3 text-slate-600">{v.temperature_celsius ?? '—'}</td>
                        <td className="px-5 py-3 text-slate-600">{v.systolic_bp ?? '—'}/{v.diastolic_bp ?? '—'}</td>
                        <td className="px-5 py-3 text-slate-600">{v.oxygen_saturation_pct ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.triage_queue && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">
                  Supervised Triage Queue ({data.assigned_department})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Encounter #</th>
                      <th className="px-5 py-3 font-semibold">MRN</th>
                      <th className="px-5 py-3 font-semibold">Department</th>
                      <th className="px-5 py-3 font-semibold">Type</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {data.triage_queue.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3 font-medium text-slate-800">{t.encounter_number}</td>
                        <td className="px-5 py-3 text-slate-600">{t.patient__mrn}</td>
                        <td className="px-5 py-3 text-slate-600">{t.department__name}</td>
                        <td className="px-5 py-3 text-slate-600">{t.encounter_type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
