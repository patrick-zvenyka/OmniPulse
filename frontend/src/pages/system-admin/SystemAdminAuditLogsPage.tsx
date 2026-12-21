import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye, FileSearch, RefreshCw, ShieldCheck } from 'lucide-react';
import { accessControlApi } from '../../api/accessControl';
import { Badge } from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import type { AuditLog } from '../../types/hospital';

const ACTION_OPTIONS = ['READ', 'CREATE', 'UPDATE', 'DELETE', 'BREAK_GLASS', 'EXPORT'];

export function SystemAdminAuditLogsPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selected, setSelected] = useState<AuditLog | null>(null);
  const [error, setError] = useState('');

  const loadData = async (targetPage = page) => {
    try {
      setError('');
      const res = await accessControlApi.listAuditLogs({
        search: search || undefined,
        action: actionFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        page: targetPage,
      });
      setLogs(res.results);
      setTotalCount(res.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit logs.');
    }
  };

  useEffect(() => {
    if (user?.role_slug === 'system-admin') {
      loadData(page);
    }
  }, [user?.role_slug, actionFilter, dateFrom, dateTo, page]);

  if (!user || user.role_slug !== 'system-admin') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs max-w-lg">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
            <ShieldCheck size={20} />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Local Security Audit Logs</h2>
        </div>
        <p className="text-sm text-slate-600">
          Sign in with a <strong className="font-semibold text-slate-900">System Admin</strong> account to inspect the local security audit trail.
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

  const handleExportCsv = () => {
    const header = ['Timestamp', 'Actor', 'Role', 'Action', 'Resource Type', 'Resource ID', 'Patient MRN', 'IP Address'];
    const rows = logs.map((l) => [
      l.timestamp,
      l.actor_id,
      l.actor_role,
      l.action,
      l.resource_type,
      l.resource_id,
      l.patient_mrn ?? '',
      l.ip_address ?? '',
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `omnipulse-audit-logs-page-${page}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / 10));
  const readsCount = logs.filter((l) => l.action === 'READ').length;
  const mutationsCount = logs.filter((l) => ['CREATE', 'UPDATE', 'DELETE'].includes(l.action)).length;
  const securityEventsCount = logs.filter((l) => ['BREAK_GLASS', 'EXPORT'].includes(l.action)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Local Security Audit Logs
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Immutable on-premises audit trail of authentications, clinical mutations, and break-glass events
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={logs.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Download size={14} /> Export Page CSV
          </button>
          <button
            type="button"
            onClick={() => loadData(page)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span>Matching Events</span>
            <FileSearch size={16} className="text-teal-700" />
          </div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{totalCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Reads / Logins (Page)</div>
          <div className="mt-2 text-3xl font-bold text-slate-900">{readsCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Mutations (Page)</div>
          <div className="mt-2 text-3xl font-bold text-sky-700">{mutationsCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Break-Glass / Export</div>
          <div className="mt-2 text-3xl font-bold text-rose-600">{securityEventsCount}</div>
        </div>
      </div>

      {/* Selected Event Detail */}
      {selected && (
        <div className="bg-white rounded-xl border border-teal-200 p-5 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              Audit Event #{selected.id} — {selected.resource_type}:{selected.resource_id}
            </h3>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
            <div><strong className="text-slate-800">Actor:</strong> {selected.actor_id} ({selected.actor_role})</div>
            <div><strong className="text-slate-800">Timestamp:</strong> {new Date(selected.timestamp).toLocaleString()}</div>
            <div><strong className="text-slate-800">IP Address:</strong> {selected.ip_address ?? '—'}</div>
            <div><strong className="text-slate-800">Patient MRN:</strong> {selected.patient_mrn ?? '—'}</div>
          </div>
        </div>
      )}

      {/* Audit Logs Table */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Audit Trail ({totalCount})</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              placeholder="Search actor, resource, MRN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <select
              value={actionFilter}
              onChange={(e) => { setPage(1); setActionFilter(e.target.value); }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            >
              <option value="">All Actions</option>
              {ACTION_OPTIONS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <input
              type="date"
              title="From date"
              value={dateFrom}
              onChange={(e) => { setPage(1); setDateFrom(e.target.value); }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <input
              type="date"
              title="To date"
              value={dateTo}
              onChange={(e) => { setPage(1); setDateTo(e.target.value); }}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => { setPage(1); loadData(1); }}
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
                <th className="px-5 py-3 font-semibold">Timestamp</th>
                <th className="px-5 py-3 font-semibold">Actor</th>
                <th className="px-5 py-3 font-semibold">Action</th>
                <th className="px-5 py-3 font-semibold">Resource</th>
                <th className="px-5 py-3 font-semibold">Patient MRN</th>
                <th className="px-5 py-3 font-semibold">IP Address</th>
                <th className="px-5 py-3 font-semibold">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 text-slate-500">{new Date(l.timestamp).toLocaleString()}</td>
                  <td className="px-5 py-3 font-medium text-slate-800">{l.actor_id} ({l.actor_role})</td>
                  <td className="px-5 py-3"><Badge value={l.action} /></td>
                  <td className="px-5 py-3 text-slate-600">{l.resource_type}:{l.resource_id}</td>
                  <td className="px-5 py-3 text-slate-600">{l.patient_mrn ?? '—'}</td>
                  <td className="px-5 py-3 text-slate-500">{l.ip_address ?? '—'}</td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => setSelected(l)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Eye size={12} /> View
                    </button>
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-5 text-slate-500">No audit logs found.</td></tr>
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

