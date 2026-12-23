import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, CheckCircle2, ClipboardList, Plus, RefreshCw, UserCheck, XCircle } from 'lucide-react';
import { departmentsApi } from '../../api/departments';
import { encountersApi } from '../../api/encounters';
import { patientsApi } from '../../api/patients';
import { practitionersApi } from '../../api/practitioners';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { Department, Encounter, Patient, Practitioner, WardBed } from '../../types/hospital';

export function MatronAdmissionsPage() {
  const { user } = useAuth();
  const [encounters, setEncounters] = useState<Encounter[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [availableBeds, setAvailableBeds] = useState<WardBed[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('IN_PROGRESS');
  const [deptFilter, setDeptFilter] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [form, setForm] = useState({
    encounter_number: '',
    encounter_type: 'INPATIENT' as 'INPATIENT' | 'EMERGENCY' | 'SURGICAL',
    patient: '',
    department: '',
    practitioner: '',
    bed_id: '',
    chief_complaint: '',
  });

  const loadAll = async () => {
    try {
      setError('');
      const [encRes, patRes, deptRes, practRes, bedsRes] = await Promise.all([
        encountersApi.list({
          search: search || undefined,
          status: statusFilter || undefined,
          department: deptFilter ? Number(deptFilter) : undefined,
        }),
        patientsApi.list(),
        departmentsApi.list(),
        practitionersApi.list({ status: 'ACTIVE' }),
        departmentsApi.listAllBeds({ status: 'AVAILABLE' }),
      ]);
      setEncounters(encRes.results);
      setTotalCount(encRes.count);
      setPatients(patRes.results);
      setDepartments(deptRes.results);
      setPractitioners(practRes.results);
      setAvailableBeds(bedsRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admissions.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'matron') {
      loadAll();
    }
  }, [user?.role_slug, statusFilter, deptFilter]);

  if (!user || user.role_slug !== 'matron') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <ClipboardList size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Inpatient Admissions</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">Matron</strong> account to admit patients, assign ward beds, and process discharges.
        </p>
        <div className="mt-5">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to="/matron"
          >
            Go to Matron Sign In
          </Link>
        </div>
      </div>
    );
  }

  const handleAdmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setNotice('');
      const patientId = Number(form.patient);
      const created = await encountersApi.create({
        encounter_number: form.encounter_number.trim(),
        encounter_type: form.encounter_type,
        patient: patientId,
        department: Number(form.department),
        practitioner: form.practitioner ? Number(form.practitioner) : null,
        chief_complaint: form.chief_complaint.trim(),
        checked_in_at: new Date().toISOString(),
      });

      await patientsApi.update(patientId, { status: 'ADMITTED' });
      if (form.bed_id) {
        await departmentsApi.assignBed(Number(form.bed_id), patientId);
      }

      setForm({
        encounter_number: '',
        encounter_type: 'INPATIENT',
        patient: '',
        department: '',
        practitioner: '',
        bed_id: '',
        chief_complaint: '',
      });
      setNotice(`Admitted patient on Encounter #${created.encounter_number}.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to admit patient.');
    }
  };

  const handleDischarge = async (enc: Encounter) => {
    try {
      setError('');
      setNotice('');
      await encountersApi.update(enc.id, {
        status: 'COMPLETED',
        discharged_at: new Date().toISOString(),
      });
      await patientsApi.update(enc.patient, { status: 'DISCHARGED' });
      setNotice(`Discharged ${enc.patient_name} (Encounter #${enc.encounter_number}).`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to discharge patient.');
    }
  };

  const handleCancel = async (enc: Encounter) => {
    try {
      setError('');
      setNotice('');
      await encountersApi.update(enc.id, { status: 'CANCELLED' });
      setNotice(`Cancelled Encounter #${enc.encounter_number}.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel encounter.');
    }
  };

  const filteredBedsForDept = form.department
    ? availableBeds.filter((b) => b.department === Number(form.department))
    : availableBeds;

  const activeAdmissions = encounters.filter((e) => e.status === 'IN_PROGRESS').length;
  const admittedPatientsCount = patients.filter((p) => p.status === 'ADMITTED').length;
  const completedCount = encounters.filter((e) => e.status === 'COMPLETED').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Patient Admissions & Discharges
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Admit patients to wards, allocate available beds, and coordinate discharges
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
            <span>Active Admissions</span>
            <UserCheck size={16} className="text-sky-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{activeAdmissions}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Admitted Patients</div>
          <div className="mt-2 text-3xl font-bold text-sky-700">{admittedPatientsCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Available Ward Beds</span>
            <BedDouble size={16} className="text-emerald-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-700">{availableBeds.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Discharged (View)</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{completedCount}</div>
        </div>
      </div>

      {/* Admit Patient Form */}
      <form onSubmit={handleAdmit} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Plus size={18} className="text-teal-700" />
          <h3 className="text-base font-semibold text-slate-900">Admit Patient to Ward</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Encounter / Admission # *</label>
            <input
              required
              value={form.encounter_number}
              onChange={(e) => setForm({ ...form, encounter_number: e.target.value })}
              placeholder="ADM-2026-001"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Admission Type *</label>
            <select
              value={form.encounter_type}
              onChange={(e) => setForm({ ...form, encounter_type: e.target.value as 'INPATIENT' | 'EMERGENCY' | 'SURGICAL' })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="INPATIENT">Inpatient Admission</option>
              <option value="EMERGENCY">Emergency / Trauma</option>
              <option value="SURGICAL">Surgical Admission</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Patient *</label>
            <select
              required
              value={form.patient}
              onChange={(e) => setForm({ ...form, patient: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Select Patient</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.first_name} {p.last_name} ({p.mrn})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Target Ward / Department *</label>
            <select
              required
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value, bed_id: '' })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Select Ward</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.available_beds} avail)</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Assign Available Bed</label>
            <select
              value={form.bed_id}
              onChange={(e) => setForm({ ...form, bed_id: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Assign later on Bed Board</option>
              {filteredBedsForDept.map((b) => (
                <option key={b.id} value={b.id}>
                  Bed {b.bed_number} (Room {b.room_number || 'N/A'})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Attending Clinician</label>
            <select
              value={form.practitioner}
              onChange={(e) => setForm({ ...form, practitioner: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Unassigned</option>
              {practitioners.map((p) => (
                <option key={p.id} value={p.id}>
                  Dr. {p.first_name} {p.last_name} ({p.primary_specialty})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Chief Complaint / Admission Reason *</label>
          <input
            required
            value={form.chief_complaint}
            onChange={(e) => setForm({ ...form, chief_complaint: e.target.value })}
            placeholder="Reason for ward admission"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            Admit Patient
          </button>
        </div>
      </form>

      {/* Admissions Queue Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Admissions Queue ({totalCount})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search encounter #, MRN, name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Wards</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed / Discharged</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
            <button
              type="button"
              onClick={loadAll}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Encounter #</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Patient</th>
                <th className="px-5 py-3 font-semibold">Ward</th>
                <th className="px-5 py-3 font-semibold">Clinician</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {encounters.map((enc) => (
                <tr key={enc.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{enc.encounter_number}</td>
                  <td className="px-5 py-3 text-slate-600">{enc.encounter_type}</td>
                  <td className="px-5 py-3 text-slate-700">{enc.patient_name} ({enc.patient_mrn})</td>
                  <td className="px-5 py-3 text-slate-600">{enc.department_name}</td>
                  <td className="px-5 py-3 text-slate-600">{enc.practitioner_name ?? 'Unassigned'}</td>
                  <td className="px-5 py-3"><Badge value={enc.status} /></td>
                  <td className="px-5 py-3">
                    {enc.status === 'IN_PROGRESS' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDischarge(enc)}
                          className="inline-flex items-center gap-1 rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                        >
                          <CheckCircle2 size={12} /> Discharge
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCancel(enc)}
                          className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                        >
                          <XCircle size={12} /> Cancel
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {encounters.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-5 text-slate-500">No admissions found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

