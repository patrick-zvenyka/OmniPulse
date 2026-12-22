import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, Building2, Check, Edit3, Plus, RefreshCw, UserCog, X } from 'lucide-react';
import { departmentsApi } from '../../api/departments';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { Department, WardBed } from '../../types/hospital';

const DEPT_TYPES = [
  { value: 'CLINICAL', label: 'Clinical Department' },
  { value: 'INPATIENT_WARD', label: 'Inpatient Ward' },
  { value: 'EMERGENCY', label: 'Emergency / Trauma' },
  { value: 'DIAGNOSTIC', label: 'Diagnostic / Lab / Radiology' },
  { value: 'SURGICAL', label: 'Surgical / Operating Theatre' },
  { value: 'OUTPATIENT', label: 'Outpatient Clinic' },
  { value: 'ADMIN', label: 'Administrative / Support' },
];

export function HospitalCapacityPage() {
  const { user } = useAuth();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [beds, setBeds] = useState<WardBed[]>([]);
  const [patientIdInput, setPatientIdInput] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [deptForm, setDeptForm] = useState({
    code: '',
    name: '',
    department_type: 'INPATIENT_WARD',
    building_wing: '',
    floor: '',
    bed_capacity: 10,
    available_beds: 10,
    extension_number: '',
    is_active: true,
  });

  const [bedForm, setBedForm] = useState({
    bed_number: '',
    room_number: '',
    status: 'AVAILABLE' as WardBed['status'],
  });

  const loadDepartments = async () => {
    try {
      setError('');
      const res = await departmentsApi.list({
        search: search || undefined,
        department_type: typeFilter || undefined,
      });
      setDepartments(res.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load hospital capacity.');
    }
  };

  const loadBeds = async (dept: Department) => {
    setSelectedDept(dept);
    try {
      setBeds(await departmentsApi.listBeds(dept.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ward beds.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'medical-superintendent') {
      loadDepartments();
    }
  }, [user?.role_slug, typeFilter]);

  if (!user || user.role_slug !== 'medical-superintendent') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <UserCog size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Hospital Capacity</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">Medical Superintendent</strong> account to manage hospital departments, wards, and bed capacity.
        </p>
        <div className="mt-5">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to="/medical-superintendent"
          >
            Go to Medical Superintendent Sign In
          </Link>
        </div>
      </div>
    );
  }

  const resetDeptForm = () => {
    setEditingId(null);
    setDeptForm({
      code: '',
      name: '',
      department_type: 'INPATIENT_WARD',
      building_wing: '',
      floor: '',
      bed_capacity: 10,
      available_beds: 10,
      extension_number: '',
      is_active: true,
    });
  };

  const handleSaveDepartment = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setNotice('');
      if (editingId) {
        await departmentsApi.update(editingId, deptForm);
        setNotice(`Updated department "${deptForm.name}".`);
      } else {
        await departmentsApi.create(deptForm);
        setNotice(`Created department "${deptForm.name}".`);
      }
      resetDeptForm();
      loadDepartments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save department.');
    }
  };

  const handleEditDepartment = (d: Department) => {
    setEditingId(d.id);
    setDeptForm({
      code: d.code,
      name: d.name,
      department_type: d.department_type,
      building_wing: d.building_wing,
      floor: d.floor,
      bed_capacity: d.bed_capacity,
      available_beds: d.available_beds,
      extension_number: d.extension_number,
      is_active: d.is_active,
    });
  };

  const handleCreateBed = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedDept) return;
    try {
      setError('');
      setNotice('');
      await departmentsApi.createBed({
        department: selectedDept.id,
        bed_number: bedForm.bed_number.trim(),
        room_number: bedForm.room_number.trim(),
        status: bedForm.status,
      });
      setBedForm({ bed_number: '', room_number: '', status: 'AVAILABLE' });
      setNotice(`Added bed ${bedForm.bed_number} to ${selectedDept.name}.`);
      loadBeds(selectedDept);
      loadDepartments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add ward bed.');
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
      await departmentsApi.assignBed(bedId, pid);
      setPatientIdInput('');
      if (selectedDept) loadBeds(selectedDept);
      loadDepartments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign bed.');
    }
  };

  const handleReleaseBed = async (bedId: number) => {
    try {
      setError('');
      await departmentsApi.releaseBed(bedId);
      if (selectedDept) loadBeds(selectedDept);
      loadDepartments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to release bed.');
    }
  };

  const handleToggleMaintenance = async (bed: WardBed) => {
    try {
      setError('');
      const nextStatus = bed.status === 'MAINTENANCE' ? 'AVAILABLE' : 'MAINTENANCE';
      await departmentsApi.updateBed(bed.id, { status: nextStatus });
      if (selectedDept) loadBeds(selectedDept);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update bed status.');
    }
  };

  const totalCapacity = departments.reduce((sum, d) => sum + d.bed_capacity, 0);
  const totalAvailable = departments.reduce((sum, d) => sum + d.available_beds, 0);
  const totalOccupied = Math.max(0, totalCapacity - totalAvailable);
  const occupancyPct = totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Hospital Capacity & Ward Beds
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage hospital departments, inpatient bed capacities, and live ward bed allocations
          </p>
        </div>
        <button
          type="button"
          onClick={loadDepartments}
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

      {/* Capacity KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Departments / Wards</span>
            <Building2 size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{departments.length}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Total Bed Capacity</span>
            <BedDouble size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{totalCapacity}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Occupied / Available</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">
            {totalOccupied} <span className="text-base font-medium text-slate-400">/ {totalAvailable}</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Occupancy Rate</div>
          <div className="mt-2 text-3xl font-bold text-teal-700">{occupancyPct}%</div>
        </div>
      </div>

      {/* Create / Edit Department Form */}
      <form onSubmit={handleSaveDepartment} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Plus size={18} className="text-teal-700" />
            <h3 className="text-base font-semibold text-slate-900">
              {editingId ? 'Edit Department / Ward' : 'Register Department / Ward'}
            </h3>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetDeptForm}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <X size={14} /> Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Code *</label>
            <input
              required
              value={deptForm.code}
              onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
              placeholder="ICU-01"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Department Name *</label>
            <input
              required
              value={deptForm.name}
              onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
              placeholder="Intensive Care Unit"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Type *</label>
            <select
              value={deptForm.department_type}
              onChange={(e) => setDeptForm({ ...deptForm, department_type: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              {DEPT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Extension</label>
            <input
              value={deptForm.extension_number}
              onChange={(e) => setDeptForm({ ...deptForm, extension_number: e.target.value })}
              placeholder="ext. 4100"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Building Wing</label>
            <input
              value={deptForm.building_wing}
              onChange={(e) => setDeptForm({ ...deptForm, building_wing: e.target.value })}
              placeholder="North Wing"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Floor</label>
            <input
              value={deptForm.floor}
              onChange={(e) => setDeptForm({ ...deptForm, floor: e.target.value })}
              placeholder="3rd Floor"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Bed Capacity</label>
            <input
              type="number"
              min={0}
              value={deptForm.bed_capacity}
              onChange={(e) => {
                const cap = Number(e.target.value);
                setDeptForm({
                  ...deptForm,
                  bed_capacity: cap,
                  available_beds: Math.min(deptForm.available_beds, cap),
                });
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Available Beds</label>
            <input
              type="number"
              min={0}
              max={deptForm.bed_capacity}
              value={deptForm.available_beds}
              onChange={(e) => setDeptForm({ ...deptForm, available_beds: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={deptForm.is_active}
              onChange={(e) => setDeptForm({ ...deptForm, is_active: e.target.checked })}
              className="h-4 w-4 accent-teal-700"
            />
            Department Active
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            <Check size={14} /> {editingId ? 'Save Changes' : 'Register Department'}
          </button>
        </div>
      </form>

      {/* Department Capacity Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Departments & Wards ({departments.length})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search code, name, wing..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Types</option>
              {DEPT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={loadDepartments}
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
                <th className="px-5 py-3 font-semibold">Code</th>
                <th className="px-5 py-3 font-semibold">Name</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Location</th>
                <th className="px-5 py-3 font-semibold">Occupancy</th>
                <th className="px-5 py-3 font-semibold">Status</th>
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
                    <td className="px-5 py-3 text-slate-500">
                      {[d.building_wing, d.floor].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="px-5 py-3 min-w-[170px]">
                      <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
                        <span>{occupied} / {d.bed_capacity}</span>
                        <span className="font-semibold">{pct}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-teal-600 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td className="px-5 py-3"><Badge value={d.is_active ? 'ACTIVE' : 'INACTIVE'} /></td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleEditDepartment(d)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <Edit3 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => loadBeds(d)}
                          className="inline-flex items-center gap-1 rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                        >
                          <BedDouble size={12} /> Beds
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {departments.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-5 text-slate-500">No departments registered yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Ward Bed Board */}
      {selectedDept && (
        <section className="bg-white rounded-xl border border-teal-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Ward Bed Board — {selectedDept.name} ({selectedDept.code})
              </h3>
              <p className="text-xs text-slate-500">
                Add ward beds, assign patients by Patient ID, release occupied beds, or toggle maintenance
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                placeholder="Patient ID to assign..."
                value={patientIdInput}
                onChange={(e) => setPatientIdInput(e.target.value)}
                className="w-44 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSelectedDept(null)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          <form onSubmit={handleCreateBed} className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap gap-2 items-center">
            <input
              required
              placeholder="Bed # (e.g. ICU-B01)"
              value={bedForm.bed_number}
              onChange={(e) => setBedForm({ ...bedForm, bed_number: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <input
              placeholder="Room # (e.g. Rm 302)"
              value={bedForm.room_number}
              onChange={(e) => setBedForm({ ...bedForm, room_number: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
            >
              + Add Bed
            </button>
          </form>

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
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {bed.status === 'AVAILABLE' && (
                    <button
                      type="button"
                      onClick={() => handleAssignBed(bed.id)}
                      className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                    >
                      Assign Patient
                    </button>
                  )}
                  {bed.status === 'OCCUPIED' && (
                    <button
                      type="button"
                      onClick={() => handleReleaseBed(bed.id)}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Release Bed
                    </button>
                  )}
                  {bed.status !== 'OCCUPIED' && (
                    <button
                      type="button"
                      onClick={() => handleToggleMaintenance(bed)}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      {bed.status === 'MAINTENANCE' ? 'Mark Available' : 'Maintenance'}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {beds.length === 0 && (
              <p className="text-sm text-slate-500">No individual beds registered in this department yet.</p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

