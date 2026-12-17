import { useEffect, useState } from 'react';
import { accessControlApi } from '../../api/accessControl';
import type { AuditLog, BreakGlassOverride, Role } from '../../types/hospital';
import { Badge } from '../../components/Badge';

export function AccessControlPage() {
  const [tab, setTab] = useState<'roles' | 'break-glass' | 'audit'>('roles');
  const [roles, setRoles] = useState<Role[]>([]);
  const [overrides, setOverrides] = useState<BreakGlassOverride[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      if (tab === 'roles') {
        const res = await accessControlApi.listRoles();
        setRoles(res.results);
      } else if (tab === 'break-glass') {
        const res = await accessControlApi.listBreakGlass();
        setOverrides(res.results);
      } else {
        const res = await accessControlApi.listAuditLogs();
        setLogs(res.results);
      }
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load access control data.');
    }
  };

  useEffect(() => {
    loadData();
  }, [tab]);

  const handleRevoke = async (id: number) => {
    try {
      await accessControlApi.revokeBreakGlass(id);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke override.');
    }
  };

  const handleReview = async (id: number) => {
    try {
      await accessControlApi.markBreakGlassReviewed(id);
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark reviewed.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Access Control, Break-Glass & Audit Logs</h2>
          <p className="page-subtitle">Hospital RBAC roles, acute-care emergency overrides, and local audit trail</p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="tabs">
        <button className={`tab-btn${tab === 'roles' ? ' active' : ''}`} onClick={() => setTab('roles')}>
          RBAC Roles
        </button>
        <button className={`tab-btn${tab === 'break-glass' ? ' active' : ''}`} onClick={() => setTab('break-glass')}>
          Break-Glass Overrides
        </button>
        <button className={`tab-btn${tab === 'audit' ? ' active' : ''}`} onClick={() => setTab('audit')}>
          Audit Logs
        </button>
      </div>

      {tab === 'roles' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Role Name</th>
                  <th>Description</th>
                  <th>Capabilities</th>
                </tr>
              </thead>
              <tbody>
                {roles.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.name}</strong></td>
                    <td>{r.description || '—'}</td>
                    <td><code>{JSON.stringify(r.capabilities)}</code></td>
                  </tr>
                ))}
                {roles.length === 0 && <tr><td colSpan={3}>No roles configured.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'break-glass' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Clinician</th>
                  <th>Patient MRN</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Auditor Review</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {overrides.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.override_code}</strong></td>
                    <td>{o.practitioner_name}</td>
                    <td>{o.patient_mrn}</td>
                    <td>{o.emergency_reason}</td>
                    <td><Badge value={o.is_active ? 'ACTIVE' : 'REVOKED'} /></td>
                    <td><Badge value={o.reviewed_by_auditor ? 'COMPLETED' : 'PENDING'} /></td>
                    <td style={{ display: 'flex', gap: 6 }}>
                      {o.is_active && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleRevoke(o.id)}>Revoke</button>
                      )}
                      {!o.reviewed_by_auditor && (
                        <button className="btn btn-sm" onClick={() => handleReview(o.id)}>Mark Reviewed</button>
                      )}
                    </td>
                  </tr>
                ))}
                {overrides.length === 0 && <tr><td colSpan={7}>No break-glass overrides recorded.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor</th>
                  <th>Action</th>
                  <th>Resource</th>
                  <th>Patient MRN</th>
                  <th>IP</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td>{new Date(l.timestamp).toLocaleString()}</td>
                    <td>{l.actor_id} ({l.actor_role})</td>
                    <td><Badge value={l.action} /></td>
                    <td>{l.resource_type}:{l.resource_id}</td>
                    <td>{l.patient_mrn ?? '—'}</td>
                    <td>{l.ip_address ?? '—'}</td>
                  </tr>
                ))}
                {logs.length === 0 && <tr><td colSpan={6}>No audit logs recorded.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

