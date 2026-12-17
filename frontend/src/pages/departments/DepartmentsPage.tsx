import { FormEvent, useEffect, useState } from 'react';
import { departmentsApi } from '../../api/departments';
import type { Department, WardBed } from '../../types/hospital';
import { Badge } from '../../components/Badge';

export function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [beds, setBeds] = useState<WardBed[]>([]);
  const [patientIdInput, setPatientIdInput] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    code: '',
    name: '',
    department_type: 'INPATIENT_WARD',
    building_wing: '',
    floor: '',
    bed_capacity: 10,
    available_beds: 10,
    extension_number: '',
  });

  const loadDepartments = async () => {
    try {
      const res = await departmentsApi.list();
      setDepartments(res.results);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load departments.');
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  const openBedBoard = async (dept: Department) => {
    setSelectedDept(dept);
    try {
      const data = await departmentsApi.listBeds(dept.id);
      setBeds(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ward beds.');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await departmentsApi.create(form);
      setShowCreate(false);
      loadDepartments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create department.');
    }
  };

  const handleAssignBed = async (bedId: number) => {
    const pid = Number(patientIdInput);
    if (!pid) {
      setError('Enter a numeric Patient ID to assign to a bed.');
      return;
    }
    try {
      await departmentsApi.assignBed(bedId, pid);
      if (selectedDept) openBedBoard(selectedDept);
      loadDepartments();
      setPatientIdInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign bed.');
    }
  };

  const handleReleaseBed = async (bedId: number) => {
    try {
      await departmentsApi.releaseBed(bedId);
      if (selectedDept) openBedBoard(selectedDept);
      loadDepartments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to release bed.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Departments & Ward Beds</h2>
          <p className="page-subtitle">Hospital units, bed capacity, and live occupancy board</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate((v) => !v)}>
          {showCreate ? 'Close Form' : '+ Add Department'}
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {showCreate && (
        <form className="card" onSubmit={handleCreate}>
          <h3>New Hospital Department / Ward</h3>
          <div className="form-grid">
            <div className="field">
              <label>Code *</label>
              <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} placeholder="ICU-01" />
            </div>
            <div className="field">
              <label>Name *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Intensive Care Unit" />
            </div>
            <div className="field">
              <label>Type *</label>
              <select value={form.department_type} onChange={(e) => setForm({ ...form, department_type: e.target.value })}>
                <option value="CLINICAL">Clinical Department</option>
                <option value="INPATIENT_WARD">Inpatient Ward</option>
                <option value="EMERGENCY">Emergency / Trauma</option>
                <option value="DIAGNOSTIC">Diagnostic / Lab / Radiology</option>
                <option value="SURGICAL">Surgical / Operating Theatre</option>
                <option value="OUTPATIENT">Outpatient Clinic</option>
              </select>
            </div>
            <div className="field">
              <label>Bed Capacity</label>
              <input type="number" min={0} value={form.bed_capacity} onChange={(e) => setForm({ ...form, bed_capacity: Number(e.target.value), available_beds: Number(e.target.value) })} />
            </div>
            <div className="field">
              <label>Wing / Floor</label>
              <input value={form.building_wing} onChange={(e) => setForm({ ...form, building_wing: e.target.value })} placeholder="North Wing, 3rd Floor" />
            </div>
            <div className="field">
              <label>Extension</label>
              <input value={form.extension_number} onChange={(e) => setForm({ ...form, extension_number: e.target.value })} placeholder="ext. 4100" />
            </div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 12 }} type="submit">Save Department</button>
        </form>
      )}

      <div className="grid-3">
        {departments.map((d) => (
          <div key={d.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{d.name}</strong>
              <Badge value={d.is_active ? 'ACTIVE' : 'INACTIVE'} />
            </div>
            <p className="page-subtitle">{d.code} · {d.department_type}</p>
            <p style={{ margin: '10px 0' }}>
              Beds Available: <strong>{d.available_beds} / {d.bed_capacity}</strong>
            </p>
            <button className="btn btn-sm" onClick={() => openBedBoard(d)}>Open Bed Board</button>
          </div>
        ))}
      </div>

      {selectedDept && (
        <div className="card">
          <div className="page-header">
            <div>
              <h3>Ward Bed Board — {selectedDept.name}</h3>
              <p className="page-subtitle">Assign available beds by Patient ID or release occupied beds</p>
            </div>
            <div className="toolbar" style={{ marginBottom: 0 }}>
              <input
                placeholder="Patient ID for assign..."
                value={patientIdInput}
                onChange={(e) => setPatientIdInput(e.target.value)}
                style={{ width: 170 }}
              />
              <button className="btn btn-sm" onClick={() => setSelectedDept(null)}>Close</button>
            </div>
          </div>

          <div className="grid-3">
            {beds.map((bed) => (
              <div key={bed.id} className={`bed-tile ${bed.status.toLowerCase()}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>Bed {bed.bed_number}</strong>
                  <Badge value={bed.status} />
                </div>
                <small>Room: {bed.room_number || 'N/A'}</small>
                {bed.current_patient_mrn && (
                  <small>Patient: {bed.current_patient_name} ({bed.current_patient_mrn})</small>
                )}
                {bed.status === 'AVAILABLE' ? (
                  <button className="btn btn-primary btn-sm" onClick={() => handleAssignBed(bed.id)}>Assign Patient</button>
                ) : bed.status === 'OCCUPIED' ? (
                  <button className="btn btn-sm" onClick={() => handleReleaseBed(bed.id)}>Release Bed</button>
                ) : null}
              </div>
            ))}
            {beds.length === 0 && <p className="page-subtitle">No individual beds registered in this department.</p>}
          </div>
        </div>
      )}
    </div>
  );
}

