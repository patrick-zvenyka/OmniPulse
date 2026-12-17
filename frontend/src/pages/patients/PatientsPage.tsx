import { FormEvent, useEffect, useState } from 'react';
import { patientsApi } from '../../api/patients';
import { accessControlApi } from '../../api/accessControl';
import type { Patient, PatientConsent } from '../../types/hospital';
import { Badge } from '../../components/Badge';

export function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<Patient | null>(null);
  const [consents, setConsents] = useState<PatientConsent[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    mrn: '',
    first_name: '',
    last_name: '',
    gender: 'M' as 'M' | 'F' | 'O',
    date_of_birth: '',
    blood_type: 'UNKNOWN',
    address: '',
    phone_number: '',
    email: '',
  });

  const [demoForm, setDemoForm] = useState({
    insurance_provider: '',
    insurance_policy_number: '',
    emergency_contact_name: '',
    emergency_contact_relationship: '',
    emergency_contact_phone: '',
  });

  const loadPatients = async () => {
    try {
      const res = await patientsApi.list({ search, status: statusFilter });
      setPatients(res.results);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load patients.');
    }
  };

  useEffect(() => {
    loadPatients();
  }, [statusFilter]);

  const openPatient = async (id: number) => {
    try {
      const [detail, consentRes] = await Promise.all([
        patientsApi.get(id),
        accessControlApi.listConsents(id),
      ]);
      setSelected(detail);
      setConsents(consentRes.results);
      setDemoForm({
        insurance_provider: detail.demographics?.insurance_provider ?? '',
        insurance_policy_number: detail.demographics?.insurance_policy_number ?? '',
        emergency_contact_name: detail.demographics?.emergency_contact_name ?? '',
        emergency_contact_relationship: detail.demographics?.emergency_contact_relationship ?? '',
        emergency_contact_phone: detail.demographics?.emergency_contact_phone ?? '',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load patient details.');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await patientsApi.create(form);
      setShowCreate(false);
      setForm({
        mrn: '',
        first_name: '',
        last_name: '',
        gender: 'M',
        date_of_birth: '',
        blood_type: 'UNKNOWN',
        address: '',
        phone_number: '',
        email: '',
      });
      loadPatients();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register patient.');
    }
  };

  const handleSaveDemographics = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await patientsApi.upsertDemographics(selected.id, demoForm);
      openPatient(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save demographics.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Patient Master Index</h2>
          <p className="page-subtitle">Hospital MRN directory, demographics, and consent records</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
          {showCreate ? 'Close Form' : '+ Register Patient'}
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {showCreate && (
        <form className="card" onSubmit={handleCreate}>
          <h3>Register New Patient</h3>
          <div className="form-grid">
            <div className="field">
              <label>MRN *</label>
              <input required value={form.mrn} onChange={(e) => setForm({ ...form, mrn: e.target.value })} placeholder="MRN-2026-0001" />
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
              <label>Gender *</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as 'M' | 'F' | 'O' })}>
                <option value="M">Male</option>
                <option value="F">Female</option>
                <option value="O">Other</option>
              </select>
            </div>
            <div className="field">
              <label>Date of Birth *</label>
              <input required type="date" value={form.date_of_birth} onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} />
            </div>
            <div className="field">
              <label>Blood Type</label>
              <select value={form.blood_type} onChange={(e) => setForm({ ...form, blood_type: e.target.value })}>
                {['UNKNOWN', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Phone Number</label>
              <input value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
            </div>
            <div className="field">
              <label>Address *</label>
              <input required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn btn-primary" type="submit">Save Patient</button>
          </div>
        </form>
      )}

      <div className="card">
        <div className="toolbar">
          <input
            placeholder="Search MRN, name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ minWidth: 260 }}
          />
          <button className="btn" onClick={loadPatients}>Search</button>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ADMITTED">Admitted</option>
            <option value="DISCHARGED">Discharged</option>
            <option value="DECEASED">Deceased</option>
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>MRN</th>
                <th>Name</th>
                <th>Gender</th>
                <th>DOB</th>
                <th>Blood</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.mrn}</strong></td>
                  <td>{p.first_name} {p.last_name}</td>
                  <td>{p.gender}</td>
                  <td>{p.date_of_birth}</td>
                  <td>{p.blood_type}</td>
                  <td><Badge value={p.status} /></td>
                  <td>
                    <button className="btn btn-sm" onClick={() => openPatient(p.id)}>View Chart</button>
                  </td>
                </tr>
              ))}
              {patients.length === 0 && (
                <tr><td colSpan={7}>No patients found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="card">
          <div className="page-header">
            <div>
              <h3>{selected.first_name} {selected.last_name} — {selected.mrn}</h3>
              <p className="page-subtitle">DOB: {selected.date_of_birth} | Blood: {selected.blood_type} | Phone: {selected.phone_number || 'N/A'}</p>
            </div>
            <button className="btn btn-sm" onClick={() => setSelected(null)}>Close</button>
          </div>
          <div className="grid-2">
            <form onSubmit={handleSaveDemographics}>
              <h4>Demographics & Emergency Contact</h4>
              <div className="form-grid">
                <div className="field">
                  <label>Insurance Provider</label>
                  <input value={demoForm.insurance_provider} onChange={(e) => setDemoForm({ ...demoForm, insurance_provider: e.target.value })} />
                </div>
                <div className="field">
                  <label>Policy Number</label>
                  <input value={demoForm.insurance_policy_number} onChange={(e) => setDemoForm({ ...demoForm, insurance_policy_number: e.target.value })} />
                </div>
                <div className="field">
                  <label>Emergency Contact</label>
                  <input value={demoForm.emergency_contact_name} onChange={(e) => setDemoForm({ ...demoForm, emergency_contact_name: e.target.value })} />
                </div>
                <div className="field">
                  <label>Emergency Phone</label>
                  <input value={demoForm.emergency_contact_phone} onChange={(e) => setDemoForm({ ...demoForm, emergency_contact_phone: e.target.value })} />
                </div>
              </div>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 10 }} type="submit">Update Demographics</button>
            </form>
            <div>
              <h4>Consent Settings</h4>
              {consents.length === 0 ? (
                <p className="page-subtitle">No explicit consent overrides recorded.</p>
              ) : (
                consents.map((c) => (
                  <div key={c.id} style={{ marginBottom: 8 }}>
                    <strong>{c.consent_type}</strong>: <Badge value={c.is_granted ? 'GRANTED' : 'REVOKED'} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

