import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, RefreshCw, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import { accessControlApi } from '../../api/accessControl';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { BreakGlassOverride } from '../../types/hospital';

export function SystemAdminBreakGlassPage() {
  const { user } = useAuth();
  const [overrides, setOverrides] = useState<BreakGlassOverride[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'revoked'>('all');
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'reviewed'>('all');
  const [selected, setSelected] = useState<BreakGlassOverride | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadData = async (targetPage = page) => {
    try {
      setError('');
      const isActiveParam =
        statusFilter === 'active' ? true : statusFilter === 'revoked' ? false : undefined;
      const reviewedParam =
        reviewFilter === 'reviewed' ? true : reviewFilter === 'pending' ? false : undefined;

      const res = await accessControlApi.listBreakGlass({
        search: search || undefined,
        is_active: isActiveParam,
        reviewed_by_auditor: reviewedParam,
        page: targetPage,
      });
      setOverrides(res.results);
      setTotalCount(res.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load break-glass overrides.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'system-admin') {
      loadData(page);
    }
  }, [user?.role_slug, statusFilter, reviewFilter, page]);

  if (!user || user.role_slug !== 'system-admin') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Break-Glass Review</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">System Admin</strong> account to review and revoke emergency break-glass overrides.
        </p>
        <div className="mt-5">
          <Link
            className="inline-flex items-center rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 transition-colors"
            to="/system-admin"
          >
            Go to System Admin Sign In
          </Link>
        </div>
      </div>
    );
  }

  const handleRevoke = async (item: BreakGlassOverride) => {
    try {
      setError('');
      setNotice('');
      const updated = await accessControlApi.revokeBreakGlass(item.id);
      if (selected?.id === item.id) setSelected(updated);
      setNotice(`Revoked break-glass override #${item.override_code}.`);
      loadData(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke override.');
    }
  };

  const handleMarkReviewed = async (item: BreakGlassOverride) => {
    try {
      setError('');
      setNotice('');
      const updated = await accessControlApi.markBreakGlassReviewed(item.id);
      if (selected?.id === item.id) setSelected(updated);
      setNotice(`Marked override #${item.override_code} as reviewed by auditor.`);
      loadData(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark override reviewed.');
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / 10));
  const activeCount = overrides.filter((o) => o.is_active).length;
  const pendingReviewCount = overrides.filter((o) => !o.reviewed_by_auditor).length;
  const reviewedCount = overrides.filter((o) => o.reviewed_by_auditor).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Emergency Break-Glass Review
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Audit acute-care chart overrides, inspect clinical justifications, and revoke active overrides
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadData(page)}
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
            <span>Matching Overrides</span>
            <ShieldAlert size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{totalCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active (Page)</div>
          <div className="mt-2 text-3xl font-bold text-rose-600">{activeCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Review</div>
          <div className="mt-2 text-3xl font-bold text-amber-600">{pendingReviewCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Reviewed</div>
          <div className="mt-2 text-3xl font-bold text-emerald-700">{reviewedCount}</div>
        </div>
      </div>

      {/* Selected Override Justification Detail */}
      {selected && (
        <div className="bg-white rounded-xl border border-teal-200 p-6 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Override #{selected.override_code} — {selected.emergency_reason}
              </h3>
              <p className="text-xs text-slate-500">
                Clinician: <strong className="text-slate-700">{selected.practitioner_name}</strong> · Patient MRN:{' '}
                <strong className="text-slate-700">{selected.patient_mrn}</strong> · Initiated:{' '}
                {new Date(selected.initiated_at).toLocaleString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-sm text-slate-700">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
              Clinical Justification
            </div>
            {selected.justification}
          </div>
          {selected.revoked_at && (
            <p className="text-xs text-slate-500">
              Revoked at: {new Date(selected.revoked_at).toLocaleString()}
            </p>
          )}
        </div>
      )}

      {/* Overrides Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Break-Glass Events ({totalCount})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search code, MRN, clinician, reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              value={statusFilter}
              onChange={(e) => { setPage(1); setStatusFilter(e.target.value as 'all' | 'active' | 'revoked'); }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="revoked">Revoked Only</option>
            </select>
            <select
              value={reviewFilter}
              onChange={(e) => { setPage(1); setReviewFilter(e.target.value as 'all' | 'pending' | 'reviewed'); }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="all">All Reviews</option>
              <option value="pending">Pending Review</option>
              <option value="reviewed">Reviewed</option>
            </select>
            <button
              type="button"
              onClick={() => { setPage(1); loadData(1); }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Search
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Code</th>
                <th className="px-5 py-3 font-semibold">Clinician</th>
                <th className="px-5 py-3 font-semibold">Patient MRN</th>
                <th className="px-5 py-3 font-semibold">Emergency Reason</th>
                <th className="px-5 py-3 font-semibold">Initiated</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Auditor</th>
                <th className="px-5 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {overrides.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-900">{o.override_code}</td>
                  <td className="px-5 py-3 text-slate-700">{o.practitioner_name}</td>
                  <td className="px-5 py-3 text-slate-600">{o.patient_mrn}</td>
                  <td className="px-5 py-3 text-slate-600">{o.emergency_reason}</td>
                  <td className="px-5 py-3 text-slate-500">{new Date(o.initiated_at).toLocaleString()}</td>
                  <td className="px-5 py-3"><Badge value={o.is_active ? 'ACTIVE' : 'REVOKED'} /></td>
                  <td className="px-5 py-3"><Badge value={o.reviewed_by_auditor ? 'COMPLETED' : 'PENDING'} /></td>
                  <td className="px-5 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(o)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Eye size={12} /> Details
                      </button>
                      {o.is_active && (
                        <button
                          type="button"
                          onClick={() => handleRevoke(o)}
                          className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2 py-1 text-xs font-medium text-white hover:bg-rose-700 cursor-pointer"
                        >
                          <XCircle size={12} /> Revoke
                        </button>
                      )}
                      {!o.reviewed_by_auditor && (
                        <button
                          type="button"
                          onClick={() => handleMarkReviewed(o)}
                          className="inline-flex items-center gap-1 rounded-md bg-teal-700 px-2 py-1 text-xs font-medium text-white hover:bg-teal-800 cursor-pointer"
                        >
                          <CheckCircle2 size={12} /> Mark Reviewed
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {overrides.length === 0 && (
                <tr><td colSpan={8} className="px-5 py-5 text-slate-500">No break-glass overrides found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Page <strong>{page}</strong> of <strong>{totalPages}</strong> · {totalCount} total events (10 per page)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

