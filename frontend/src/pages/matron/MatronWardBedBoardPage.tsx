import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BedDouble, ClipboardList, Plus, RefreshCw } from 'lucide-react';
import { departmentsApi } from '../../api/departments';
import { patientsApi } from '../../api/patients';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { Department, Patient, WardBed } from '../../types/hospital';

export function MatronWardBedBoardPage() {
  const { user } = useAuth();
  const [beds, setBeds] = useState<WardBed[]>([]);
  const [totalBeds, setTotalBeds] = useState(0);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [newBed, setNewBed] = useState({
    department: '',
    bed_number: '',
    room_number: '',
    status: 'AVAILABLE' as WardBed['status'],
  });

  const loadAll = async () => {
    try {
      setError('');
      const [bedsRes, deptsRes, patRes] = await Promise.all([
        departmentsApi.listAllBeds({
          department: deptFilter ? Number(deptFilter) : undefined,
          status: statusFilter || undefined,
          search: search || undefined,
        }),
        departmentsApi.list(),
        patientsApi.list(),
      ]);
      setBeds(bedsRes.results);
      setTotalBeds(bedsRes.count);
      setDepartments(deptsRes.results);
      setPatients(patRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ward bed board.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'matron') {
      loadAll();
    }
  }, [user?.role_slug, deptFilter, statusFilter]);

  if (!user || user.role_slug !== 'matron') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <ClipboardList size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Ward Bed Board</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">Matron</strong> account to manage ward beds across the hospital.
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

  const handleCreateBed = async (e: FormEvent) => {
    e.preventDefault();
    if (!newBed.department) return;
    try {
      setError('');
      setNotice('');
      await departmentsApi.createBed({
        department: Number(newBed.department),
        bed_number: newBed.bed_number.trim(),
        room_number: newBed.room_number.trim(),
        status: newBed.status,
      });
      setNewBed({ department: '', bed_number: '', room_number: '', status: 'AVAILABLE' });
      setNotice('New ward bed added.');
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create ward bed.');
    }
  };

  const handleAssign = async (bed: WardBed) => {
    const pid = Number(selectedPatientId);
    if (!pid) {
      setError('Select a patient from the assignment bar before assigning a bed.');
      return;
    }
    try {
      setError('');
      setNotice('');
      await departmentsApi.assignBed(bed.id, pid);
      setNotice(`Assigned patient to Bed ${bed.bed_number}.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign bed.');
    }
  };

  const handleRelease = async (bed: WardBed) => {
    try {
      setError('');
      setNotice('');
      await departmentsApi.releaseBed(bed.id);
      setNotice(`Released Bed ${bed.bed_number}.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to release bed.');
    }
  };

  const handleSetStatus = async (bed: WardBed, nextStatus: WardBed['status']) => {
    try {
      setError('');
      setNotice('');
      await departmentsApi.updateBed(bed.id, { status: nextStatus });
      setNotice(`Bed ${bed.bed_number} marked ${nextStatus}.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update bed status.');
    }
  };

  const deptNameById = new Map(departments.map((d) => [d.id, `${d.name} (${d.code})`]));
  const availableCount = beds.filter((b) => b.status === 'AVAILABLE').length;
  const occupiedCount = beds.filter((b) => b.status === 'OCCUPIED').length;
  const heldCount = beds.filter((b) => b.status === 'RESERVED' || b.status === 'MAINTENANCE').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Hospital Ward Bed Board
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Live bed allocation, patient assignment, and ward housekeeping status across all units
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
            <span>Total Beds</span>
            <BedDouble size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{totalBeds}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Available</div>
          <div className="mt-2 text-3xl font-bold text-emerald-700">{availableCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Occupied</div>
          <div className="mt-2 text-3xl font-bold text-sky-700">{occupiedCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Reserved / Maintenance</div>
          <div className="mt-2 text-3xl font-bold text-amber-600">{heldCount}</div>
        </div>
      </div>

      {/* Add Ward Bed Form */}
      <form onSubmit={handleCreateBed} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-wrap gap-3 items-end">
        <div className="flex items-center gap-2 w-full mb-1">
          <Plus size={16} className="text-teal-700" />
          <h3 className="text-sm font-semibold text-slate-900">Add Bed to Ward</h3>
        </div>
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Ward / Department *</label>
          <select
            required
            value={newBed.department}
            onChange={(e) => setNewBed({ ...newBed, department: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
          >
            <option value="">Select Ward</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
            ))}
          </select>
        </div>
        <div className="min-w-[140px]">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Bed # *</label>
          <input
            required
            placeholder="e.g. W1-B04"
            value={newBed.bed_number}
            onChange={(e) => setNewBed({ ...newBed, bed_number: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div className="min-w-[140px]">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Room #</label>
          <input
            placeholder="e.g. Room 102"
            value={newBed.room_number}
            onChange={(e) => setNewBed({ ...newBed, room_number: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
        >
          + Add Bed
        </button>
      </form>

      {/* Filter & Patient Assignment Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            placeholder="Search bed #, room, MRN..."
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
            <option value="AVAILABLE">Available</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="RESERVED">Reserved</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>
          <button
            type="button"
            onClick={loadAll}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Filter
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600">Assign Patient:</span>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none min-w-[200px]"
          >
            <option value="">Select patient for bed...</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.first_name} {p.last_name} ({p.mrn})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Visual Bed Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {beds.map((bed) => (
          <div
            key={bed.id}
            className={`rounded-xl border p-4 shadow-xs space-y-2.5 ${
              bed.status === 'AVAILABLE'
                ? 'border-emerald-200 bg-emerald-50/40'
                : bed.status === 'OCCUPIED'
                  ? 'border-sky-200 bg-sky-50/40'
                  : bed.status === 'RESERVED'
                    ? 'border-amber-200 bg-amber-50/40'
                    : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-slate-900">Bed {bed.bed_number}</div>
                <div className="text-xs text-slate-500">
                  {deptNameById.get(bed.department) ?? `Ward #${bed.department}`} · Room {bed.room_number || 'N/A'}
                </div>
              </div>
              <Badge value={bed.status} />
            </div>

            {bed.current_patient_mrn && (
              <div className="rounded-lg bg-white/80 border border-sky-200 px-3 py-2 text-xs text-slate-700">
                <strong className="text-slate-900">{bed.current_patient_name}</strong> · MRN {bed.current_patient_mrn}
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {bed.status === 'AVAILABLE' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleAssign(bed)}
                    className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                  >
                    Assign Patient
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetStatus(bed, 'RESERVED')}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Reserve
                  </button>
                </>
              )}
              {bed.status === 'OCCUPIED' && (
                <button
                  type="button"
                  onClick={() => handleRelease(bed)}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Release Bed
                </button>
              )}
              {bed.status !== 'OCCUPIED' && (
                <button
                  type="button"
                  onClick={() => handleSetStatus(bed, bed.status === 'MAINTENANCE' ? 'AVAILABLE' : 'MAINTENANCE')}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {bed.status === 'MAINTENANCE' ? 'Mark Available' : 'Maintenance'}
                </button>
              )}
            </div>
          </div>
        ))}
        {beds.length === 0 && (
          <div className="col-span-full bg-white rounded-xl border border-slate-200 p-6 text-sm text-slate-500">
            No ward beds found. Add a bed above or register wards first.
          </div>
        )}
      </div>
    </div>
  );
}

