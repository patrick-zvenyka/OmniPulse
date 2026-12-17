import { FormEvent, useEffect, useState } from 'react';
import { mortalityApi } from '../../api/mortality';
import type { DeathRegistration } from '../../types/hospital';
import { Badge } from '../../components/Badge';

export function MortalityPage() {
  const [records, setRecords] = useState<DeathRegistration[]>([]);
  const [selected, setSelected] = useState<DeathRegistration | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    registration_number: '',
    patient: '',
    date_of_death: '',
    place_of_death_type: 'INPATIENT_WARD',
    certifying_practitioner: '',
  });

  const [causeForm, setCauseForm] = useState({
    line_type: 'IMMEDIATE_A',
    icd11_code: '',
    condition_description: '',
    interval_onset_to_death: '',
  });

  const loadRecords = async () => {
    try {
      const res = await mortalityApi.list();
      setRecords(res.results);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load mortality records.');
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await mortalityApi.create({
        registration_number: form.registration_number,
        patient: Number(form.patient),
        date_of_death: new Date(form.date_of_death).toISOString(),
        place_of_death_type: form.place_of_death_type,
        certifying_practitioner: form.certifying_practitioner ? Number(form.certifying_practitioner) : null,
      });
      setShowCreate(false);
      loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create death registration.');
    }
  };

  const handleAddCause = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await mortalityApi.addCause(selected.id, { part: 'I', ...causeForm });
      setCauseForm({ line_type: 'IMMEDIATE_A', icd11_code: '', condition_description: '', interval_onset_to_death: '' });
      setSelected(await mortalityApi.get(selected.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add cause of death.');
    }
  };

  const handleCertify = async (id: number) => {
    try {
      const updated = await mortalityApi.certify(id);
      setSelected(updated);
      loadRecords();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to certify death registration.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Mortality & ICD-11 Death Certification</h2>
          <p className="page-subtitle">Hospital death registrations and WHO Part I/II cause-of-death coding</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
          {showCreate ? 'Close Form' : '+ New Death Registration'}
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {showCreate && (
        <form className="card" onSubmit={handleCreate}>
          <h3>Draft Death Registration</h3>
          <div className="form-grid">
            <div className="field">
              <label>Registration # *</label>
              <input required value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} placeholder="DTH-2026-001" />
            </div>
            <div className="field">
              <label>Patient ID *</label>
              <input required type="number" value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} />
            </div>
            <div className="field">
              <label>Date & Time of Death *</label>
              <input required type="datetime-local" value={form.date_of_death} onChange={(e) => setForm({ ...form, date_of_death: e.target.value })} />
            </div>
            <div className="field">
              <label>Place of Death *</label>
              <select value={form.place_of_death_type} onChange={(e) => setForm({ ...form, place_of_death_type: e.target.value })}>
                <option value="INPATIENT_WARD">Inpatient Ward</option>
                <option value="ICU">Intensive Care Unit</option>
                <option value="EMERGENCY">Emergency / Trauma</option>
                <option value="OPERATING_THEATRE">Operating Theatre</option>
                <option value="BROUGHT_IN_DEAD">Brought In Dead (BID)</option>
              </select>
            </div>
            <div className="field">
              <label>Certifying Practitioner ID</label>
              <input type="number" value={form.certifying_practitioner} onChange={(e) => setForm({ ...form, certifying_practitioner: e.target.value })} />
            </div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} type="submit">Create Draft</button>
        </form>
      )}

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Registration #</th>
                <th>Patient MRN</th>
                <th>Date of Death</th>
                <th>Place</th>
                <th>Certifying Clinician</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.registration_number}</strong></td>
                  <td>{r.patient_mrn}</td>
                  <td>{new Date(r.date_of_death).toLocaleString()}</td>
                  <td>{r.place_of_death_type}</td>
                  <td>{r.certifying_practitioner_name ?? 'Unassigned'}</td>
                  <td><Badge value={r.status} /></td>
                  <td>
                    <button className="btn btn-sm" onClick={() => setSelected(r)}>Open Certificate</button>
                  </td>
                </tr>
              ))}
              {records.length === 0 && <tr><td colSpan={7}>No mortality registrations found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="card">
          <div className="page-header">
            <h3>Certificate #{selected.registration_number} — MRN {selected.patient_mrn}</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              {selected.status === 'DRAFT' && (
                <button className="btn btn-primary btn-sm" onClick={() => handleCertify(selected.id)}>Certify Death</button>
              )}
              <button className="btn btn-sm" onClick={() => setSelected(null)}>Close</button>
            </div>
          </div>
          {selected.status === 'DRAFT' && (
            <form onSubmit={handleAddCause} className="form-grid" style={{ marginBottom: 14 }}>
              <select value={causeForm.line_type} onChange={(e) => setCauseForm({ ...causeForm, line_type: e.target.value })}>
                <option value="IMMEDIATE_A">Line (a) Immediate Cause</option>
                <option value="INTERMEDIATE_B">Line (b) Due to</option>
                <option value="INTERMEDIATE_C">Line (c) Due to</option>
                <option value="UNDERLYING_D">Line (d) Underlying Cause</option>
              </select>
              <input required placeholder="ICD-11 Code" value={causeForm.icd11_code} onChange={(e) => setCauseForm({ ...causeForm, icd11_code: e.target.value })} />
              <input required placeholder="Condition Description" value={causeForm.condition_description} onChange={(e) => setCauseForm({ ...causeForm, condition_description: e.target.value })} />
              <input required placeholder="Interval (e.g. 2 hours)" value={causeForm.interval_onset_to_death} onChange={(e) => setCauseForm({ ...causeForm, interval_onset_to_death: e.target.value })} />
              <button className="btn btn-primary btn-sm" type="submit">Add Part I Cause</button>
            </form>
          )}
          <div>
            <h4>WHO Part I Causal Sequence</h4>
            {selected.cause_sequences.map((c) => (
              <div key={c.id} style={{ marginBottom: 6 }}>
                <strong>{c.line_type}</strong> [{c.icd11_code}]: {c.condition_description} ({c.interval_onset_to_death})
              </div>
            ))}
            {selected.cause_sequences.length === 0 && <p className="page-subtitle">No Part I causes recorded yet.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

