import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi, HOSPITAL_ROLES, type RoleDashboardPayload, type RoleSlug } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/Badge';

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
      <div className="card">
        <h2>{meta.label} Dashboard</h2>
        <p className="page-subtitle">
          Sign in with a <strong>{meta.label}</strong> account to view this role dashboard.
        </p>
        <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
          <Link className="btn btn-primary" to={`/login/${roleSlug}`}>
            Go to {meta.label} Sign In
          </Link>
          <Link className="btn" to="/login">All Role Portals</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>{data?.title ?? `${meta.label} Dashboard`}</h2>
          <p className="page-subtitle">
            Signed in as {user.full_name} ({user.role_label}) · Endpoint: <code>/api/auth/{roleSlug}/dashboard/</code>
          </p>
        </div>
        <Badge value={user.role} />
      </div>

      {error && <div className="error-banner">{error}</div>}

      {data && (
        <>
          <div className="grid-3">
            {Object.entries(data.metrics).map(([key, val]) => (
              <div key={key} className="card">
                <div className="page-subtitle" style={{ textTransform: 'capitalize' }}>
                  {key.replace(/_/g, ' ')}
                </div>
                <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{val}</div>
              </div>
            ))}
          </div>

          {data.recent_audit_logs && (
            <div className="card">
              <h3>Recent Audit Events</h3>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Actor</th><th>Action</th><th>Resource</th><th>Timestamp</th></tr></thead>
                  <tbody>
                    {data.recent_audit_logs.map((l) => (
                      <tr key={l.id}>
                        <td>{l.actor_id}</td>
                        <td><Badge value={l.action} /></td>
                        <td>{l.resource_type}</td>
                        <td>{new Date(l.timestamp).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.pending_referrals && (
            <div className="card">
              <h3>Pending Referrals</h3>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Referral #</th><th>Specialty</th><th>Priority</th></tr></thead>
                  <tbody>
                    {data.pending_referrals.map((r) => (
                      <tr key={r.id}>
                        <td>{r.referral_number}</td>
                        <td>{r.target_specialty}</td>
                        <td><Badge value={r.priority} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.wards && (
            <div className="card">
              <h3>Ward Bed Summary</h3>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Code</th><th>Ward</th><th>Available / Capacity</th></tr></thead>
                  <tbody>
                    {data.wards.map((w) => (
                      <tr key={w.id}>
                        <td>{w.code}</td>
                        <td>{w.name}</td>
                        <td>{w.available_beds} / {w.bed_capacity}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.active_encounters && (
            <div className="card">
              <h3>Active Encounters</h3>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Encounter #</th><th>Type</th><th>MRN</th><th>Department</th><th>Complaint</th></tr></thead>
                  <tbody>
                    {data.active_encounters.map((e) => (
                      <tr key={e.id}>
                        <td>{e.encounter_number}</td>
                        <td>{e.encounter_type}</td>
                        <td>{e.patient__mrn}</td>
                        <td>{e.department__name}</td>
                        <td>{e.chief_complaint}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.recent_vitals && (
            <div className="card">
              <h3>Recent Vital Signs</h3>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Encounter #</th><th>MRN</th><th>Temp (°C)</th><th>BP</th><th>SpO2 (%)</th></tr></thead>
                  <tbody>
                    {data.recent_vitals.map((v) => (
                      <tr key={v.id}>
                        <td>{v.encounter__encounter_number}</td>
                        <td>{v.encounter__patient__mrn}</td>
                        <td>{v.temperature_celsius ?? '—'}</td>
                        <td>{v.systolic_bp ?? '—'}/{v.diastolic_bp ?? '—'}</td>
                        <td>{v.oxygen_saturation_pct ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {data.triage_queue && (
            <div className="card">
              <h3>Supervised Triage Queue ({data.assigned_department})</h3>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Encounter #</th><th>MRN</th><th>Department</th><th>Type</th></tr></thead>
                  <tbody>
                    {data.triage_queue.map((t) => (
                      <tr key={t.id}>
                        <td>{t.encounter_number}</td>
                        <td>{t.patient__mrn}</td>
                        <td>{t.department__name}</td>
                        <td>{t.encounter_type}</td>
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

