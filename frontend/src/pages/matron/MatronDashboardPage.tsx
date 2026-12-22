import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  ClipboardList,
  GraduationCap,
  HeartPulse,
  RefreshCw,
  UserCheck,
  Users,
} from 'lucide-react';
import { authApi, type RoleDashboardPayload } from '../../api/auth';
import { departmentsApi } from '../../api/departments';
import { encountersApi } from '../../api/encounters';
import { patientsApi } from '../../api/patients';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { Department, Encounter, Patient, WardBed } from '../../types/hospital';

export function MatronDashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<RoleDashboardPayload | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedWard, setSelectedWard] = useState<Department | null>(null);
  const [beds, setBeds] = useState<WardBed[]>([]);
  const [admittedPatients, setAdmittedPatients] = useState<Patient[]>([]);
  const [inpatientEncounters, setInpatientEncounters] = useState<Encounter[]>([]);
  const [patientIdInput, setPatientIdInput] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadAll = async () => {
    try {
      setError('');
      const [dash, deptsRes, patRes, encRes] = await Promise.all([
        authApi.getDashboard('matron'),
        departmentsApi.list(),
        patientsApi.list({ status: 'ADMITTED' }),
        encountersApi.list({ encounter_type: 'INPATIENT', status: 'IN_PROGRESS' }),
      ]);
      setSummary(dash);
      setDepartments(deptsRes.results);
      setAdmittedPatients(patRes.results);
      setInpatientEncounters(encRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Matron dashboard.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'matron') {
      loadAll();
    }
  }, [user?.role_slug]);

  if (!user || user.role_slug !== 'matron') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <ClipboardList size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Matron Portal</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">Matron</strong> account to manage ward bed operations, nursing staff, and inpatient admissions.
        </p>
        <div className="mt-5 flex items-center gap-3">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to="/matron"
          >
            Go to Matron Sign In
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

  const openWardBeds = async (dept: Department) => {
    setSelectedWard(dept);
    try {
      setBeds(await departmentsApi.listBeds(dept.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ward beds.');
    }
  };

  const handleAssignBed = async (bedId: number) => {
    const pid = Number(patientIdInput);
    if (!pid) {
      setError('Enter a numeric Patient ID to assign to a bed.');
      return;
    }
    try {
      setError('');
      setNotice('');
      await departmentsApi.assignBed(bedId, pid);
      setPatientIdInput('');
      setNotice(`Assigned Patient #${pid} to bed.`);
      if (selectedWard) openWardBeds(selectedWard);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign bed.');
    }
  };

  const handleReleaseBed = async (bedId: number) => {
    try {
      setError('');
      setNotice('');
      await departmentsApi.releaseBed(bedId);
      setNotice('Bed released and marked available.');
      if (selectedWard) openWardBeds(selectedWard);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to release bed.');
    }
  };

  const handleDischargeEncounter = async (enc: Encounter) => {
    try {
      setError('');
      setNotice('');
      await encountersApi.update(enc.id, {
        status: 'COMPLETED',
        discharged_at: new Date().toISOString(),
      });
      setNotice(`Encounter #${enc.encounter_number} marked completed / discharged.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to discharge encounter.');
    }
  };

  const metrics = summary?.metrics ?? {};
  const nursingStaff = summary?.nursing_staff ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Matron Nursing & Ward Operations Dashboard
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Inpatient ward bed occupancy, nursing staff supervision, and active admissions · Signed in as{' '}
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

      {/* Matron KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Admitted Patients</span>
            <UserCheck size={16} className="text-sky-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.admitted_patients ?? 0}</div>
          <div className="mt-1 text-xs text-slate-500">{metrics.active_inpatient_encounters ?? 0} active inpatient stays</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Occupied Beds</span>
            <BedDouble size={16} className="text-sky-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.occupied_beds ?? 0}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Available Beds</span>
            <BedDouble size={16} className="text-emerald-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-emerald-700">{metrics.available_beds ?? 0}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Registered Nurses</span>
            <HeartPulse size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.nurses_count ?? 0}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Student Nurses</span>
            <GraduationCap size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{metrics.student_nurses_count ?? 0}</div>
        </div>
      </div>

      {/* Ward Bed Board */}
      <section id="wards" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BedDouble size={16} className="text-teal-700" />
            <h3 className="text-sm font-semibold text-slate-900">Ward Bed Summary ({departments.length})</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Code</th>
                <th className="px-5 py-3 font-semibold">Ward / Department</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Occupancy</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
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
                    <td className="px-5 py-3 min-w-[180px]">
                      <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                        <span>{d.available_beds} available / {d.bed_capacity} total</span>
                        <span className="font-semibold">{pct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-teal-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => openWardBeds(d)}
                        className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                      >
                        Manage Beds
                      </button>
                    </td>
                  </tr>
                );
              })}
              {departments.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-5 text-slate-500">No wards or departments registered yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedWard && (
        <section className="bg-white rounded-xl border border-teal-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Bed Board — {selectedWard.name} ({selectedWard.code})
              </h3>
              <p className="text-xs text-slate-500">Assign available beds by Patient ID or release occupied beds</p>
            </div>
            <div className="flex items-center gap-2">
              <input
                placeholder="Patient ID..."
                value={patientIdInput}
                onChange={(e) => setPatientIdInput(e.target.value)}
                className="w-36 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSelectedWard(null)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {beds.map((bed) => (
              <div
                key={bed.id}
                className={`rounded-lg border p-4 space-y-2 ${
                  bed.status === 'AVAILABLE'
                    ? 'border-emerald-200 bg-emerald-50/40'
                    : bed.status === 'OCCUPIED'
                      ? 'border-sky-200 bg-sky-50/40'
                      : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <strong className="text-sm text-slate-900">Bed {bed.bed_number}</strong>
                  <Badge value={bed.status} />
                </div>
                <div className="text-xs text-slate-500">Room: {bed.room_number || 'N/A'}</div>
                {bed.current_patient_mrn && (
                  <div className="text-xs font-medium text-slate-700">
                    {bed.current_patient_name} ({bed.current_patient_mrn})
                  </div>
                )}
                {bed.status === 'AVAILABLE' ? (
                  <button
                    type="button"
                    onClick={() => handleAssignBed(bed.id)}
                    className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                  >
                    Assign Patient
                  </button>
                ) : bed.status === 'OCCUPIED' ? (
                  <button
                    type="button"
                    onClick={() => handleReleaseBed(bed.id)}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Release Bed
                  </button>
                ) : null}
              </div>
            ))}
            {beds.length === 0 && (
              <p className="text-sm text-slate-500">No individual beds registered in this ward.</p>
            )}
          </div>
        </section>
      )}

      {/* Nursing Staff Roster */}
      <section id="staff" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users size={16} className="text-teal-700" />
            <h3 className="text-sm font-semibold text-slate-900">Nursing Staff Roster ({nursingStaff.length})</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Username</th>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Assigned Ward</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {nursingStaff.map((n) => (
                <tr key={n.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{n.username}</td>
                  <td className="px-5 py-3 text-slate-700">{`${n.first_name} ${n.last_name}`.trim() || '—'}</td>
                  <td className="px-5 py-3"><Badge value={n.role} /></td>
                  <td className="px-5 py-3 text-slate-600">{n.department__name ?? 'Hospital-wide'}</td>
                  <td className="px-5 py-3"><Badge value={n.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                </tr>
              ))}
              {nursingStaff.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-5 text-slate-500">No nursing staff accounts found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Inpatient Admissions */}
      <section id="admissions" className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck size={16} className="text-sky-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Active Inpatient Admissions ({inpatientEncounters.length}) · Admitted Patients ({admittedPatients.length})
            </h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Encounter #</th>
                <th className="px-5 py-3 font-semibold">Patient</th>
                <th className="px-5 py-3 font-semibold">Ward / Department</th>
                <th className="px-5 py-3 font-semibold">Attending Clinician</th>
                <th className="px-5 py-3 font-semibold">Checked In</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {inpatientEncounters.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{e.encounter_number}</td>
                  <td className="px-5 py-3 text-slate-700">{e.patient_name} ({e.patient_mrn})</td>
                  <td className="px-5 py-3 text-slate-600">{e.department_name}</td>
                  <td className="px-5 py-3 text-slate-600">{e.practitioner_name ?? 'Unassigned'}</td>
                  <td className="px-5 py-3 text-slate-500">{new Date(e.checked_in_at).toLocaleString()}</td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => handleDischargeEncounter(e)}
                      className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                    >
                      Discharge
                    </button>
                  </td>
                </tr>
              ))}
              {inpatientEncounters.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-5 text-slate-500">No active inpatient admissions.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
