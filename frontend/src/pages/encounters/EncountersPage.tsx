import { FormEvent, useEffect, useState } from 'react';
import { encountersApi } from '../../api/encounters';
import type { Encounter } from '../../types/hospital';
import { Badge } from '../../components/Badge';

export function EncountersPage() {
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [selected, setSelected] = useState<Encounter | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    encounter_number: '',
    encounter_type: 'OUTPATIENT' as Encounter['encounter_type'],
    patient: '',
    department: '',
    practitioner: '',
    chief_complaint: '',
  });

  const [vitalsForm, setVitalsForm] = useState({
    temperature_celsius: '',
    systolic_bp: '',
    diastolic_bp: '',
    heart_rate_bpm: '',
    oxygen_saturation_pct: '',
  });

  const [diagForm, setDiagForm] = useState({
    icd11_code: '',
    description: '',
    diagnosis_type: 'PRIMARY' as 'PRELIMINARY' | 'PRIMARY' | 'SECONDARY' | 'DIFFERENTIAL',
  });

  const loadEncounters = async () => {
    try {
      const res = await encountersApi.list({ encounter_type: typeFilter });
      setEncounters(res.results);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load encounters.');
    }
  };

  useEffect(() => {
    loadEncounters();
  }, [typeFilter]);

  const openChart = async (id: number) => {
    try {
      setSelected(await encountersApi.get(id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load encounter chart.');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await encountersApi.create({
        encounter_number: form.encounter_number,
        encounter_type: form.encounter_type,
        patient: Number(form.patient),
        department: Number(form.department),
        practitioner: form.practitioner ? Number(form.practitioner) : null,
        chief_complaint: form.chief_complaint,
        checked_in_at: new Date().toISOString(),
      });
      setShowCreate(false);
      loadEncounters();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to check in encounter.');
    }
  };

  const handleAddVitals = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await encountersApi.addVitals(selected.id, {
        temperature_celsius: vitalsForm.temperature_celsius || null,
        systolic_bp: vitalsForm.systolic_bp ? Number(vitalsForm.systolic_bp) : null,
        diastolic_bp: vitalsForm.diastolic_bp ? Number(vitalsForm.diastolic_bp) : null,
        heart_rate_bpm: vitalsForm.heart_rate_bpm ? Number(vitalsForm.heart_rate_bpm) : null,
        oxygen_saturation_pct: vitalsForm.oxygen_saturation_pct || null,
      });
      openChart(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record vitals.');
    }
  };

  const handleAddDiagnosis = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      await encountersApi.addDiagnosis(selected.id, diagForm);
      setDiagForm({ icd11_code: '', description: '', diagnosis_type: 'PRIMARY' });
      openChart(selected.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record diagnosis.');
    }
  };

  const handleComplete = async (id: number) => {
    try {
      await encountersApi.update(id, {
        status: 'COMPLETED',
        discharged_at: new Date().toISOString(),
      });
      loadEncounters();
      if (selected?.id === id) openChart(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete encounter.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Encounters & Clinical Triage</h2>
          <p className="page-subtitle">Check-in queue, vital signs, ICD-11 diagnoses, and discharge</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
          {showCreate ? 'Close Form' : '+ New Check-In'}
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {showCreate && (
        <form className="card" onSubmit={handleCreate}>
          <h3>Check In / Admit Patient</h3>
          <div className="form-grid">
            <div className="field">
              <label>Encounter Number *</label>
              <input required value={form.encounter_number} onChange={(e) => setForm({ ...form, encounter_number: e.target.value })} placeholder="ENC-2026-001" />
            </div>
            <div className="field">
              <label>Type *</label>
              <select value={form.encounter_type} onChange={(e) => setForm({ ...form, encounter_type: e.target.value as Encounter['encounter_type'] })}>
                <option value="OUTPATIENT">Outpatient Visit</option>
                <option value="INPATIENT">Inpatient Admission</option>
                <option value="EMERGENCY">Emergency / Triage</option>
                <option value="SURGICAL">Surgical Procedure</option>
                <option value="FOLLOW_UP">Follow-Up</option>
              </select>
            </div>
            <div className="field">
              <label>Patient ID *</label>
              <input required type="number" value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} />
            </div>
            <div className="field">
              <label>Department ID *</label>
              <input required type="number" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
            <div className="field">
              <label>Practitioner ID</label>
              <input type="number" value={form.practitioner} onChange={(e) => setForm({ ...form, practitioner: e.target.value })} />
            </div>
            <div className="field">
              <label>Chief Complaint *</label>
              <input required value={form.chief_complaint} onChange={(e) => setForm({ ...form, chief_complaint: e.target.value })} />
            </div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} type="submit">Create Encounter</button>
        </form>
      )}

      <div className="card">
        <div className="toolbar">
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All Encounter Types</option>
            <option value="OUTPATIENT">Outpatient</option>
            <option value="INPATIENT">Inpatient</option>
            <option value="EMERGENCY">Emergency</option>
            <option value="SURGICAL">Surgical</option>
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Encounter #</th>
                <th>Type</th>
                <th>Patient</th>
                <th>Department</th>
                <th>Clinician</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {encounters.map((enc) => (
                <tr key={enc.id}>
                  <td><strong>{enc.encounter_number}</strong></td>
                  <td>{enc.encounter_type}</td>
                  <td>{enc.patient_name} ({enc.patient_mrn})</td>
                  <td>{enc.department_name}</td>
                  <td>{enc.practitioner_name ?? 'Unassigned'}</td>
                  <td><Badge value={enc.status} /></td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm" onClick={() => openChart(enc.id)}>Chart</button>
                    {enc.status === 'IN_PROGRESS' && (
                      <button className="btn btn-primary btn-sm" onClick={() => handleComplete(enc.id)}>Discharge</button>
                    )}
                  </td>
                </tr>
              ))}
              {encounters.length === 0 && <tr><td colSpan={7}>No encounters found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="card">
          <div className="page-header">
            <div>
              <h3>Encounter Chart #{selected.encounter_number}</h3>
              <p className="page-subtitle">Chief Complaint: {selected.chief_complaint}</p>
            </div>
            <button className="btn btn-sm" onClick={() => setSelected(null)}>Close</button>
          </div>
          <div className="grid-2">
            <div>
              <h4>Record Vital Signs</h4>
              <form onSubmit={handleAddVitals} className="form-grid">
                <input placeholder="Temp (°C)" value={vitalsForm.temperature_celsius} onChange={(e) => setVitalsForm({ ...vitalsForm, temperature_celsius: e.target.value })} />
                <input placeholder="Systolic BP" type="number" value={vitalsForm.systolic_bp} onChange={(e) => setVitalsForm({ ...vitalsForm, systolic_bp: e.target.value })} />
                <input placeholder="Diastolic BP" type="number" value={vitalsForm.diastolic_bp} onChange={(e) => setVitalsForm({ ...vitalsForm, diastolic_bp: e.target.value })} />
                <input placeholder="Heart Rate (BPM)" type="number" value={vitalsForm.heart_rate_bpm} onChange={(e) => setVitalsForm({ ...vitalsForm, heart_rate_bpm: e.target.value })} />
                <input placeholder="SpO2 (%)" value={vitalsForm.oxygen_saturation_pct} onChange={(e) => setVitalsForm({ ...vitalsForm, oxygen_saturation_pct: e.target.value })} />
                <button className="btn btn-primary btn-sm" type="submit">Save Vitals</button>
              </form>
              <div style={{ marginTop: 10 }}>
                {(selected.vital_signs ?? []).map((v) => (
                  <div key={v.id} style={{ fontSize: 12, marginBottom: 4 }}>
                    Temp: {v.temperature_celsius ?? '-'}°C · BP: {v.systolic_bp ?? '-'}/{v.diastolic_bp ?? '-'} · HR: {v.heart_rate_bpm ?? '-'} · SpO2: {v.oxygen_saturation_pct ?? '-'}%
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4>ICD-11 Diagnoses</h4>
              <form onSubmit={handleAddDiagnosis} className="form-grid">
                <input required placeholder="ICD-11 Code (e.g. BA40)" value={diagForm.icd11_code} onChange={(e) => setDiagForm({ ...diagForm, icd11_code: e.target.value })} />
                <input required placeholder="Description" value={diagForm.description} onChange={(e) => setDiagForm({ ...diagForm, description: e.target.value })} />
                <select value={diagForm.diagnosis_type} onChange={(e) => setDiagForm({ ...diagForm, diagnosis_type: e.target.value as 'PRIMARY' })}>
                  <option value="PRIMARY">Primary</option>
                  <option value="PRELIMINARY">Preliminary</option>
                  <option value="SECONDARY">Secondary</option>
                  <option value="DIFFERENTIAL">Differential</option>
                </select>
                <button className="btn btn-primary btn-sm" type="submit">Add Diagnosis</button>
              </form>
              <div style={{ marginTop: 10 }}>
                {(selected.diagnoses ?? []).map((d) => (
                  <div key={d.id} style={{ fontSize: 13, marginBottom: 4 }}>
                    <strong>{d.icd11_code}</strong> ({d.diagnosis_type}): {d.description}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

