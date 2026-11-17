import { RotateCcw, Info, AlertTriangle } from 'lucide-react';
import { useIssues } from '../context/IssuesContext';

export default function SampleDataNotice({ compact = false }) {
  const { resetSampleData, isLoading, error, dbIssuesCount, isSupabaseConfigured } =
    useIssues();

  return (
    <div className="space-y-2">
      <div
        role="note"
        className={`flex flex-col gap-2 rounded-lg border border-cyan-500/20 bg-cyan-950/20 px-4 ${
          compact ? 'py-2.5' : 'py-3'
        } text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between`}
      >
        <div className="flex items-start gap-2.5 sm:items-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400 sm:mt-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold text-cyan-200">
              {isSupabaseConfigured ? 'Supabase + Demo Dataset:' : 'Sample Data Mode:'}
            </strong>{' '}
            {isLoading
              ? 'Loading persisted reports from Supabase PostgreSQL...'
              : isSupabaseConfigured
                ? `Displaying ${dbIssuesCount} persisted database ${
                    dbIssuesCount === 1 ? 'report' : 'reports'
                  } merged with demonstration sample records.`
                : 'Displaying demonstration civic records only (Supabase env vars not detected).'}
          </span>
        </div>
        <button
          type="button"
          onClick={resetSampleData}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 self-start rounded-md border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <RotateCcw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{isSupabaseConfigured ? 'Refresh Reports' : 'Reset Sample Data'}</span>
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-950/25 px-4 py-2.5 text-xs text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
