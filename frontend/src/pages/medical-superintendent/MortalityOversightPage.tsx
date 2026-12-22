import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, FileHeart, Plus, RefreshCw, UserCog } from 'lucide-react';
import { departmentsApi } from '../../api/departments';
import { mortalityApi } from '../../api/mortality';
import { patientsApi } from '../../api/patients';
import { practitionersApi } from '../../api/practitioners';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { DeathRegistration, Department, Patient, Practitioner } from '../../types/hospital';

const PLACE_OPTIONS = [
  { value: 'INPATIENT_WARD', label: 'Inpatient Ward' },
  { value: 'ICU', label: 'Intensive Care Unit' },
  { value: 'EMERGENCY', label: 'Emergency / Trauma' },
  { value: 'OPERATING_THEATRE', label: 'Operating Theatre' },
  { value: 'BROUGHT_IN_DEAD', label: 'Brought In Dead (BID)' },
  { value: 'OTHER', label: 'Other Hospital Area' },
];

export function MortalityOversightPage() {
  const { user } = useAuth();
  const [records, setRecords] = useState<DeathRegistration[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [practitioners, setPractitioners] = useState<Practitioner[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [placeFilter, setPlaceFilter] = useState('');
  const [selected, setSelected] = useState<DeathRegistration | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [draftForm, setDraftForm] = useState({
    registration_number: '',
    patient: '',
    date_of_death: '',
    place_of_death_type: 'INPATIENT_WARD',
    department: '',
    certifying_practitioner: '',
  });

  const [causeForm, setCauseForm] = useState({
    part: 'I' as 'I' | 'II',
    line_type: 'IMMEDIATE_A',
    icd11_code: '',
    condition_description: '',
    interval_onset_to_death: '',
  });

  const loadAll = async () => {
    try {
      setError('');
      const [mortRes, patRes, deptRes, practRes] = await Promise.all([
        mortalityApi.list({
          search: search || undefined,
          status: statusFilter || undefined,
          place_of_death_type: placeFilter || undefined,
        }),
        patientsApi.list(),
        departmentsApi.list(),
        practitionersApi.list({ status: 'ACTIVE' }),
      ]);
      setRecords(mortRes.results);
      setTotalCount(mortRes.count);
      setPatients(patRes.results);
      setDepartments(deptRes.results);
      setPractitioners(practRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load mortality oversight data.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'medical-superintendent') {
      loadAll();
    }
  }, [user?.role_slug, statusFilter, placeFilter]);

  if (!user || user.role_slug !== 'medical-superintendent') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <UserCog size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Mortality Oversight</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">Medical Superintendent</strong> account to review mortality insights and certify death registrations.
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

  const handleCreateDraft = async (e: FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      setNotice('');
      const created = await mortalityApi.create({
        registration_number: draftForm.registration_number.trim(),
        patient: Number(draftForm.patient),
        date_of_death: new Date(draftForm.date_of_death).toISOString(),
        place_of_death_type: draftForm.place_of_death_type,
        department: draftForm.department ? Number(draftForm.department) : null,
        certifying_practitioner: draftForm.certifying_practitioner
          ? Number(draftForm.certifying_practitioner)
          : null,
      });
      setDraftForm({
        registration_number: '',
        patient: '',
        date_of_death: '',
        place_of_death_type: 'INPATIENT_WARD',
        department: '',
        certifying_practitioner: '',
      });
      setSelected(created);
      setNotice(`Draft death registration #${created.registration_number} created.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create death registration.');
    }
  };

  const handleAddCause = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      setError('');
      setNotice('');
      await mortalityApi.addCause(selected.id, causeForm);
      setCauseForm({
        part: 'I',
        line_type: 'IMMEDIATE_A',
        icd11_code: '',
        condition_description: '',
        interval_onset_to_death: '',
      });
      const refreshed = await mortalityApi.get(selected.id);
      setSelected(refreshed);
      setNotice('Cause of death entry added.');
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add cause of death.');
    }
  };

  const handleCertify = async (reg: DeathRegistration) => {
    try {
      setError('');
      setNotice('');
      const updated = await mortalityApi.certify(reg.id);
      if (selected?.id === reg.id) setSelected(updated);
      setNotice(`Death registration #${reg.registration_number} certified.`);
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to certify death registration.');
    }
  };

  const draftsCount = records.filter((r) => r.status === 'DRAFT').length;
  const certifiedCount = records.filter((r) => r.status === 'CERTIFIED' || r.status === 'REGISTERED').length;
  const criticalAreaCount = records.filter(
    (r) => r.place_of_death_type === 'ICU' || r.place_of_death_type === 'EMERGENCY',
  ).length;

  const placeCounts = PLACE_OPTIONS.map((opt) => ({
    ...opt,
    count: records.filter((r) => r.place_of_death_type === opt.value).length,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Mortality Insights & ICD-11 Certification
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Hospital mortality trends, WHO Part I/II cause-of-death review, and certification oversight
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
            <span>Total Registrations</span>
            <FileHeart size={16} className="text-rose-600" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{totalCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Draft Certificates</div>
          <div className="mt-2 text-3xl font-bold text-amber-600">{draftsCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Certified / Registered</div>
          <div className="mt-2 text-3xl font-bold text-emerald-700">{certifiedCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">ICU / Emergency</div>
          <div className="mt-2 text-3xl font-bold text-rose-600">{criticalAreaCount}</div>
        </div>
      </div>

      {/* Place of Death Distribution */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
          Mortality Distribution by Hospital Location
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {placeCounts.map((p) => {
            const pct = records.length > 0 ? Math.round((p.count / records.length) * 100) : 0;
            return (
              <div key={p.value} className="rounded-lg bg-slate-50 border border-slate-100 p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-semibold text-slate-700">{p.label}</span>
                  <span className="text-slate-500">{p.count} ({pct}%)</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-600 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Draft Death Registration Form */}
      <form onSubmit={handleCreateDraft} className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Plus size={18} className="text-teal-700" />
          <h3 className="text-base font-semibold text-slate-900">New Death Registration (Draft)</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Registration # *</label>
            <input
              required
              value={draftForm.registration_number}
              onChange={(e) => setDraftForm({ ...draftForm, registration_number: e.target.value })}
              placeholder="DTH-2026-001"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Patient *</label>
            <select
              required
              value={draftForm.patient}
              onChange={(e) => setDraftForm({ ...draftForm, patient: e.target.value })}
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
            <label className="block text-xs font-semibold text-slate-600 mb-1">Date & Time of Death *</label>
            <input
              required
              type="datetime-local"
              value={draftForm.date_of_death}
              onChange={(e) => setDraftForm({ ...draftForm, date_of_death: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Place of Death *</label>
            <select
              value={draftForm.place_of_death_type}
              onChange={(e) => setDraftForm({ ...draftForm, place_of_death_type: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              {PLACE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Department / Ward</label>
            <select
              value={draftForm.department}
              onChange={(e) => setDraftForm({ ...draftForm, department: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Optional</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Certifying Clinician</label>
            <select
              value={draftForm.certifying_practitioner}
              onChange={(e) => setDraftForm({ ...draftForm, certifying_practitioner: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              <option value="">Optional</option>
              {practitioners.map((p) => (
                <option key={p.id} value={p.id}>
                  Dr. {p.first_name} {p.last_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors cursor-pointer"
          >
            Create Draft Registration
          </button>
        </div>
      </form>

      {/* Selected Death Certificate WHO Part I & II Inspector */}
      {selected && (
        <section className="bg-white rounded-xl border border-teal-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Death Certificate #{selected.registration_number} — MRN {selected.patient_mrn}
              </h3>
              <p className="text-xs text-slate-500">
                Status: <Badge value={selected.status} /> · Date of Death:{' '}
                {new Date(selected.date_of_death).toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {selected.status === 'DRAFT' && (
                <button
                  type="button"
                  onClick={() => handleCertify(selected)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  <CheckCircle2 size={14} /> Certify Death
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>

          {selected.status === 'DRAFT' && (
            <form onSubmit={handleAddCause} className="p-4 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              <select
                value={causeForm.part}
                onChange={(e) => setCauseForm({ ...causeForm, part: e.target.value as 'I' | 'II' })}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="I">WHO Part I (Causal Chain)</option>
                <option value="II">WHO Part II (Contributing)</option>
              </select>
              {causeForm.part === 'I' && (
                <select
                  value={causeForm.line_type}
                  onChange={(e) => setCauseForm({ ...causeForm, line_type: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="IMMEDIATE_A">Line (a) Immediate</option>
                  <option value="INTERMEDIATE_B">Line (b) Due to</option>
                  <option value="INTERMEDIATE_C">Line (c) Due to</option>
                  <option value="UNDERLYING_D">Line (d) Underlying</option>
                </select>
              )}
              <input
                required
                placeholder="ICD-11 Code (e.g. MC82)"
                value={causeForm.icd11_code}
                onChange={(e) => setCauseForm({ ...causeForm, icd11_code: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
              />
              <input
                required
                placeholder="Condition description"
                value={causeForm.condition_description}
                onChange={(e) => setCauseForm({ ...causeForm, condition_description: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
              />
              <div className="flex gap-2">
                <input
                  required={causeForm.part === 'I'}
                  placeholder="Interval (e.g. 2h)"
                  value={causeForm.interval_onset_to_death}
                  onChange={(e) => setCauseForm({ ...causeForm, interval_onset_to_death: e.target.value })}
                  className="flex-1 min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer shrink-0"
                >
                  Add
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                WHO Part I — Cause Sequence
              </h4>
              <div className="space-y-2">
                {selected.cause_sequences.map((c) => (
                  <div key={c.id} className="rounded-lg border border-slate-200 p-3 text-xs">
                    <div className="font-semibold text-slate-900">
                      {c.line_type} · [{c.icd11_code}]
                    </div>
                    <div className="text-slate-700 mt-0.5">{c.condition_description}</div>
                    <div className="text-slate-400 mt-0.5">Interval: {c.interval_onset_to_death}</div>
                  </div>
                ))}
                {selected.cause_sequences.length === 0 && (
                  <p className="text-xs text-slate-500">No Part I causes recorded.</p>
                )}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                WHO Part II — Contributing Conditions
              </h4>
              <div className="space-y-2">
                {selected.contributing_conditions.map((c) => (
                  <div key={c.id} className="rounded-lg border border-slate-200 p-3 text-xs">
                    <div className="font-semibold text-slate-900">[{c.icd11_code}]</div>
                    <div className="text-slate-700 mt-0.5">{c.condition_description}</div>
                  </div>
                ))}
                {selected.contributing_conditions.length === 0 && (
                  <p className="text-xs text-slate-500">No Part II contributing conditions recorded.</p>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Mortality Registry Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Mortality Registry ({totalCount})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search registration #, MRN, name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="CERTIFIED">Certified</option>
              <option value="REGISTERED">Registered</option>
              <option value="VOIDED">Voided</option>
            </select>
            <select
              value={placeFilter}
              onChange={(e) => setPlaceFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Locations</option>
              {PLACE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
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
                <th className="px-5 py-3 font-semibold">Registration #</th>
                <th className="px-5 py-3 font-semibold">Patient MRN</th>
                <th className="px-5 py-3 font-semibold">Date of Death</th>
                <th className="px-5 py-3 font-semibold">Place</th>
                <th className="px-5 py-3 font-semibold">Certifying Clinician</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{r.registration_number}</td>
                  <td className="px-5 py-3 text-slate-700">{r.patient_mrn}</td>
                  <td className="px-5 py-3 text-slate-500">{new Date(r.date_of_death).toLocaleString()}</td>
                  <td className="px-5 py-3 text-slate-600">{r.place_of_death_type}</td>
                  <td className="px-5 py-3 text-slate-600">{r.certifying_practitioner_name ?? 'Unassigned'}</td>
                  <td className="px-5 py-3"><Badge value={r.status} /></td>
                  <td className="px-5 py-3 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelected(r)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Eye size={12} /> Certificate
                    </button>
                    {r.status === 'DRAFT' && (
                      <button
                        type="button"
                        onClick={() => handleCertify(r)}
                        className="rounded-md bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                      >
                        Certify
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-5 text-slate-500">No mortality registrations found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

