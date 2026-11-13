import { RotateCcw, Info } from 'lucide-react';
import { useIssues } from '../context/IssuesContext';

export default function SampleDataNotice({ compact = false }) {
  const { resetSampleData } = useIssues();

  return (
    <div
      role="note"
      className={`flex flex-col gap-2 rounded-lg border border-cyan-500/20 bg-cyan-950/20 px-4 ${
        compact ? 'py-2.5' : 'py-3'
      } text-xs text-slate-300 sm:flex-row sm:items-center sm:justify-between`}
    >
      <div className="flex items-start gap-2.5 sm:items-center">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400 sm:mt-0" aria-hidden="true" />
        <span>
          <strong className="font-semibold text-cyan-200">Sample Data Mode:</strong>{' '}
          Showing demonstration civic records stored in local session memory (no live database connected).
        </span>
      </div>
      <button
        type="button"
        onClick={resetSampleData}
        className="inline-flex items-center gap-1.5 self-start rounded-md border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Reset Sample Data</span>
      </button>
    </div>
  );
}
