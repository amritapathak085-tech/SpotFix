import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, Search, ExternalLink, CheckCircle2, ShieldAlert, LogOut } from 'lucide-react';
import {
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  MUNICIPAL_CREWS,
} from '../data/sampleIssues';
import { useIssues } from '../context/IssuesContext';
import { useAuth } from '../context/AuthContext';
import SampleDataNotice from '../components/SampleDataNotice';
import { StatusIndicator } from '../components/StatusIndicator';

export default function AdminDashboardPage() {
  const { issues, isLoading, dbIssuesCount, updateIssueAdmin } = useIssues();
  const { user, signOutAdmin } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [permissionError, setPermissionError] = useState('');

  const stats = useMemo(() => {
    const open = issues.filter((i) => i.status !== 'Resolved').length;
    const dispatched = issues.filter((i) => i.status === 'Dispatched').length;
    const critical = issues.filter(
      (i) => i.priority === 'Critical' && i.status !== 'Resolved'
    ).length;
    const resolved = issues.filter((i) => i.status === 'Resolved').length;
    return { open, dispatched, critical, resolved };
  }, [issues]);

  const categoryCounts = useMemo(() => {
    const total = Math.max(1, issues.length);
    return ISSUE_CATEGORIES.map((category) => {
      const count = issues.filter((i) => i.category === category).length;
      return {
        category,
        count,
        pct: Math.round((count / total) * 100),
      };
    });
  }, [issues]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return issues.filter((issue) => {
      if (statusFilter !== 'All' && issue.status !== statusFilter) return false;
      if (!q) return true;
      return `${issue.id} ${issue.title} ${issue.district} ${issue.assignedCrew} ${issue.address}`
        .toLowerCase()
        .includes(q);
    });
  }, [issues, searchQuery, statusFilter]);

  const handleRowUpdate = async (issueId, updates) => {
    setFeedbackMessage('');
    setPermissionError('');
    setUpdatingId(issueId);

    try {
      const result = await updateIssueAdmin(issueId, updates);
      if (result.ok) {
        setFeedbackMessage(result.message);
      } else {
        setPermissionError(
          result.message ||
            'Update rejected by database security policies. Authenticated admin access is required.'
        );
      }
    } catch (err) {
      setPermissionError(
        err?.message || 'Unable to process update request.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      'ID',
      'Title',
      'Category',
      'Status',
      'Priority',
      'District',
      'Address',
      'Assigned Crew',
      'Upvotes',
    ];
    const rows = filteredRows.map((i) =>
      [
        i.id,
        `"${i.title.replace(/"/g, '""')}"`,
        i.category,
        i.status,
        i.priority,
        `"${i.district}"`,
        `"${i.address.replace(/"/g, '""')}"`,
        `"${i.assignedCrew}"`,
        i.upvotes,
      ].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'spotfix-sample-issues.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-50">
            Municipal Admin Dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Triage persisted database reports, assign field crews, and update repair statuses across all municipal districts.
            {user?.email ? (
              <span className="ml-1.5 font-mono text-xs text-cyan-300">
                · Signed in as {user.email}
              </span>
            ) : null}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0D1628] px-4 py-2 text-xs font-semibold text-slate-100 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download CSV</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0D1628] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-rose-500/50 hover:text-rose-200 transition-colors whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="mb-8 space-y-3">
        <SampleDataNotice compact />
        {permissionError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-lg border border-rose-500/35 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
          >
            <span className="inline-flex items-start gap-2">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{permissionError}</span>
            </span>
            <button
              type="button"
              onClick={() => setPermissionError('')}
              className="shrink-0 text-rose-300/80 hover:text-rose-100"
            >
              Dismiss
            </button>
          </div>
        )}
        {feedbackMessage && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/30 bg-emerald-950/25 px-4 py-2.5 text-xs text-emerald-200"
          >
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{feedbackMessage}</span>
            </span>
            <button
              type="button"
              onClick={() => setFeedbackMessage('')}
              className="text-emerald-300/80 hover:text-emerald-100"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* 4-Column Tabular KPI Strip */}
      <section
        aria-label="Operations Queue Summary"
        className="mb-8 grid grid-cols-2 divide-y divide-slate-800/80 overflow-hidden rounded-xl border border-slate-800/90 bg-[#0D1628] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="p-5">
          <p className="text-xs text-slate-400">Active Open Queue</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-50 tabular-nums">
            {stats.open}
          </p>
          <p className="mt-1 text-xs text-slate-500">Pending resolution</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-400">Dispatched Units</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-amber-300 tabular-nums">
            {stats.dispatched}
          </p>
          <p className="mt-1 text-xs text-slate-500">Field teams assigned</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-400">Critical Priority</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-rose-400 tabular-nums">
            {stats.critical}
          </p>
          <p className="mt-1 text-xs text-slate-500">24h SLA target</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-400">Resolved Reports</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-300 tabular-nums">
            {stats.resolved}
          </p>
          <p className="mt-1 text-xs text-slate-500">Closed in sample set</p>
        </div>
      </section>

      {/* Category Distribution Breakdown */}
      <section className="mb-8 rounded-xl border border-slate-800/90 bg-[#0D1628] p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Volume by Infrastructure Category
          </h2>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            {dbIssuesCount} database · {issues.length - dbIssuesCount} demo sample
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categoryCounts.map((item) => (
            <div key={item.category} className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-slate-300">{item.category}</span>
                <span className="font-mono font-medium text-cyan-300 tabular-nums">
                  {item.count}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  style={{ width: `${Math.max(8, item.pct)}%` }}
                  className="h-full rounded-full bg-cyan-400 transition-all duration-300"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Triage & Dispatch Table */}
      <section className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#0D1628]">
        <div className="flex flex-col gap-4 border-b border-slate-800/80 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#070D19] p-1">
            {['All', ...ISSUE_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter table by ID, crew, ward..."
              aria-label="Filter dispatch table"
              className="w-full rounded-lg border border-slate-700/90 bg-[#070D19] py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
            />
          </div>
        </div>

        {isLoading ? (
          <div aria-busy="true" className="space-y-3 p-5">
            {[1, 2, 3, 4].map((slot) => (
              <div
                key={slot}
                className="h-12 animate-pulse rounded-lg border border-slate-800/80 bg-[#091223]"
              />
            ))}
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-200">
              No records match the current admin filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
              className="mt-3 text-xs font-medium text-cyan-300 hover:text-cyan-200"
            >
              Reset table filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800/80 bg-[#091223] text-slate-400">
                  <th className="px-4 py-3 font-medium whitespace-nowrap">ID</th>
                  <th className="px-4 py-3 font-medium">Issue & Location</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Category</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Priority</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 font-medium whitespace-nowrap">Assigned Crew</th>
                  <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Votes</th>
                  <th className="px-4 py-3 font-medium text-right whitespace-nowrap">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredRows.map((issue) => (
                  <tr
                    key={issue.id}
                    className="transition-colors hover:bg-slate-800/30"
                  >
                    <td className="px-4 py-3.5 font-mono font-semibold text-cyan-300 tabular-nums whitespace-nowrap">
                      <div>{issue.id}</div>
                      <div
                        className={`mt-0.5 font-sans text-[11px] font-medium ${
                          issue.isSample ? 'text-slate-500' : 'text-emerald-400'
                        }`}
                      >
                        {issue.isSample ? 'Demo Sample' : 'Database'}
                      </div>
                    </td>

                    <td className="max-w-xs px-4 py-3.5">
                      <Link
                        to={`/issues/${issue.id}`}
                        className="block truncate font-medium text-slate-100 hover:text-cyan-300 transition-colors"
                      >
                        {issue.title}
                      </Link>
                      <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                        {issue.address} · {issue.district}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-slate-300 whitespace-nowrap">
                      {issue.category}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <select
                        aria-label={`Priority for ${issue.id}`}
                        value={issue.priority}
                        disabled={issue.isSample || updatingId === issue.id}
                        title={
                          issue.isSample
                            ? 'Sample demo records are read-only; admin updates apply only to database records.'
                            : undefined
                        }
                        onChange={(e) =>
                          handleRowUpdate(issue.id, { priority: e.target.value })
                        }
                        className="rounded-md border border-slate-700 bg-[#070D19] px-2 py-1 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {ISSUE_PRIORITIES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <StatusIndicator status={issue.status} />
                        <select
                          aria-label={`Status for ${issue.id}`}
                          value={issue.status}
                          disabled={issue.isSample || updatingId === issue.id}
                          title={
                            issue.isSample
                              ? 'Sample demo records are read-only; admin updates apply only to database records.'
                              : undefined
                          }
                          onChange={(e) =>
                            handleRowUpdate(issue.id, { status: e.target.value })
                          }
                          className="rounded-md border border-slate-700 bg-[#070D19] px-2 py-1 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {ISSUE_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <select
                        aria-label={`Assigned crew for ${issue.id}`}
                        value={issue.assignedCrew}
                        disabled={issue.isSample || updatingId === issue.id}
                        title={
                          issue.isSample
                            ? 'Sample demo records are read-only; admin updates apply only to database records.'
                            : undefined
                        }
                        onChange={(e) =>
                          handleRowUpdate(issue.id, { assignedCrew: e.target.value })
                        }
                        className="rounded-md border border-slate-700 bg-[#070D19] px-2 py-1 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {MUNICIPAL_CREWS.map((crew) => (
                          <option key={crew} value={crew}>
                            {crew}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3.5 text-right font-mono text-slate-300 tabular-nums whitespace-nowrap">
                      {issue.upvotes}
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <Link
                        to={`/issues/${issue.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors"
                      >
                        <span>Inspect</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
