import { FormEvent, useEffect, useState } from 'react';
import { practitionersApi } from '../../api/practitioners';
import type { Practitioner } from '../../types/hospital';
import { Badge } from '../../components/Badge';

export function PractitionersPage() {
  const [staff, setStaff] = useState<Practitioner[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Practitioner | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    employee_id: '',
    license_number: '',
    first_name: '',
    last_name: '',
    email: '',
    primary_specialty: '',
  });

  const loadStaff = async () => {
    try {
      const res = await practitionersApi.list({ search });
      setStaff(res.results);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load practitioners.');
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await practitionersApi.create(form);
      setShowCreate(false);
      loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register practitioner.');
    }
  };

  const openDetail = async (id: number) => {
    try {
      setSelected(await practitionersApi.get(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clinician profile.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Clinical Staff & Practitioners</h2>
          <p className="page-subtitle">Hospital clinicians, council credentials, and department assignments</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
          {showCreate ? 'Close Form' : '+ Add Clinician'}
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {showCreate && (
        <form className="card" onSubmit={handleCreate}>
          <h3>Register Clinical Staff</h3>
          <div className="form-grid">
            <div className="field">
              <label>Employee ID *</label>
              <input required value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })} placeholder="EMP-1001" />
            </div>
            <div className="field">
              <label>License Number *</label>
              <input required value={form.license_number} onChange={(e) => setForm({ ...form, license_number: e.target.value })} />
            </div>
            <div className="field">
              <label>First Name *</label>
              <input required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} />
            </div>
            <div className="field">
              <label>Last Name *</label>
              <input required value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} />
            </div>
            <div className="field">
              <label>Email *</label>
              <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="field">
              <label>Primary Specialty *</label>
              <input required value={form.primary_specialty} onChange={(e) => setForm({ ...form, primary_specialty: e.target.value })} />
            </div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} type="submit">Save Clinician</button>
        </form>
      )}

      <div className="card">
        <div className="toolbar">
          <input placeholder="Search employee ID, name, specialty..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ minWidth: 260 }} />
          <button className="btn" onClick={loadStaff}>Search</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>License</th>
                <th>Specialty</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {staff.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.employee_id}</strong></td>
                  <td>{p.first_name} {p.last_name}</td>
                  <td>{p.license_number}</td>
                  <td>{p.primary_specialty}</td>
                  <td><Badge value={p.status} /></td>
                  <td><button className="btn btn-sm" onClick={() => openDetail(p.id)}>Details</button></td>
                </tr>
              ))}
              {staff.length === 0 && <tr><td colSpan={6}>No practitioners found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="card">
          <div className="page-header">
            <h3>Dr. {selected.first_name} {selected.last_name} ({selected.employee_id})</h3>
            <button className="btn btn-sm" onClick={() => setSelected(null)}>Close</button>
          </div>
          <div className="grid-2">
            <div>
              <h4>Council Credentials</h4>
              {(selected.council_credentials ?? []).map((c) => (
                <div key={c.id} style={{ marginBottom: 8 }}>
                  <strong>{c.council_name}</strong> ({c.cadre}) — #{c.registration_number} · Expires {c.expiry_date} <Badge value={c.status} />
                </div>
              ))}
              {(selected.council_credentials ?? []).length === 0 && <p className="page-subtitle">No credentials recorded.</p>}
            </div>
            <div>
              <h4>Department Assignments</h4>
              {(selected.role_assignments ?? []).map((r) => (
                <div key={r.id} style={{ marginBottom: 8 }}>
                  <strong>{r.role_title}</strong> @ {r.department_name} <Badge value={r.is_active ? 'ACTIVE' : 'INACTIVE'} />
                </div>
              ))}
              {(selected.role_assignments ?? []).length === 0 && <p className="page-subtitle">No department assignments.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

