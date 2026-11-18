import { Link } from 'react-router-dom';
import { ArrowUpRight, ThumbsUp, MapPin } from 'lucide-react';
import { useIssues } from '../context/IssuesContext';
import { resolveIssueImage } from '../utils/issueImage';
import ImageWithFallback from './ImageWithFallback';
import { PriorityIndicator, StatusIndicator } from './StatusIndicator';

export default function IssueCard({ issue }) {
  const { toggleUpvote } = useIssues();
  const resolvedImage = resolveIssueImage(issue);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-800/90 bg-[#0D1628] transition-colors duration-150 hover:border-cyan-500/40">
      <Link
        to={`/issues/${issue.id}`}
        className="block aspect-[4/3] w-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        <ImageWithFallback
          src={resolvedImage.src}
          fallbackSrc={resolvedImage.fallbackSrc}
          isFallback={resolvedImage.isFallback}
          showFallbackBadge
          alt={issue.title}
          category={issue.category}
          fallbackTitle={`${issue.category} · ${issue.address}`}
          containerClassName="relative h-full w-full overflow-hidden bg-[#0A1324]"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Clean unboxed 1-line metadata */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
            <span className="font-mono font-medium text-cyan-300 tabular-nums">
              {issue.id}
            </span>
            <span aria-hidden="true">·</span>
            <span>{issue.category}</span>
            <span aria-hidden="true">·</span>
            <span>{issue.reportedRelative}</span>
            <span aria-hidden="true">·</span>
            <span className={issue.isSample ? 'text-slate-500' : 'text-emerald-400'}>
              {issue.isSample ? 'Demo Sample' : 'Database'}
            </span>
          </div>

          <h3 className="mt-2 font-display text-base font-semibold leading-snug text-slate-100 group-hover:text-cyan-200 transition-colors">
            <Link
              to={`/issues/${issue.id}`}
              className="focus-visible:outline-none focus-visible:underline"
            >
              {issue.title}
            </Link>
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">
            {issue.description}
          </p>
        </div>

        <div className="mt-5 space-y-3 border-t border-slate-800/80 pt-3.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            <span className="truncate">{issue.address}</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <StatusIndicator status={issue.status} />
              <span className="text-slate-700" aria-hidden="true">
                /
              </span>
              <PriorityIndicator priority={issue.priority} compact />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleUpvote(issue.id)}
                aria-pressed={issue.upvotedByUser}
                aria-label={`Upvote ${issue.id}, current count ${issue.upvotes}`}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  issue.upvotedByUser
                    ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-700/80 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-slate-100'
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{issue.upvotes}</span>
              </button>

              <Link
                to={`/issues/${issue.id}`}
                aria-label={`Inspect report ${issue.id}`}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors whitespace-nowrap"
              >
                <span>Inspect</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
