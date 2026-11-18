import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  MapPin,
  ThumbsUp,
  User,
  Clock,
  Wrench,
  MessageSquare,
} from 'lucide-react';
import { useIssues } from '../context/IssuesContext';
import { resolveIssueImage } from '../utils/issueImage';
import ImageWithFallback from '../components/ImageWithFallback';
import CivicDistrictMap from '../components/CivicDistrictMap';
import SampleDataNotice from '../components/SampleDataNotice';
import { PriorityIndicator, StatusIndicator } from '../components/StatusIndicator';

export default function IssueDetailsPage() {
  const { id } = useParams();
  const { issues, isLoading, toggleUpvote, addComment } = useIssues();

  const issue = issues.find((item) => item.id === id);

  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentError, setCommentError] = useState('');

  if (!issue && isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <SampleDataNotice compact />
        </div>
        <div
          aria-busy="true"
          aria-label="Loading issue details"
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          <div className="h-[460px] animate-pulse rounded-xl border border-slate-800/90 bg-[#0D1628] lg:col-span-7" />
          <div className="h-[460px] animate-pulse rounded-xl border border-slate-800/90 bg-[#0D1628] lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-slate-100">
          Civic Issue Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          No report with identifier <span className="font-mono text-cyan-300">{id}</span> exists in the database or sample records.
        </p>
        <div className="mt-6 flex items-center justify-center gap-4">
          <Link
            to="/explore"
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
          >
            Back to Explore Issues
          </Link>
          <Link
            to="/issues/SF-2048"
            className="text-sm font-medium text-cyan-300 hover:text-cyan-200"
          >
            View Sample SF-2048 →
          </Link>
        </div>
      </div>
    );
  }

  const handleCommentSubmit = (event) => {
    event.preventDefault();
    if (commentText.trim().length < 4) {
      setCommentError('Please enter a brief observation (at least 4 characters).');
      return;
    }
    setCommentError('');
    addComment(issue.id, commentAuthor, commentText);
    setCommentText('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb & Sample Notice */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-400">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-cyan-300 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Explore Issues</span>
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-mono text-cyan-300 tabular-nums">{issue.id}</span>
        </nav>

        <Link
          to="/admin"
          className="text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
        >
          Manage Status in Admin Console →
        </Link>
      </div>

      <div className="mb-8">
        <SampleDataNotice compact />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Primary Evidence & Community Notes */}
        <div className="space-y-8 lg:col-span-7">
          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
              <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                {issue.id}
              </span>
              <span aria-hidden="true">·</span>
              <span>{issue.category}</span>
              <span aria-hidden="true">·</span>
              <span>{issue.district}</span>
              <span aria-hidden="true">·</span>
              <span>Reported {issue.reportedRelative}</span>
              <span aria-hidden="true">·</span>
              <span className={issue.isSample ? 'text-slate-500' : 'text-emerald-400'}>
                {issue.isSample ? 'Demo Sample' : 'Database Record'}
              </span>
            </div>

            <h1
              className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {issue.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-800/80 py-3.5">
              <div className="flex flex-wrap items-center gap-4">
                <StatusIndicator status={issue.status} />
                <span className="text-slate-700" aria-hidden="true">
                  /
                </span>
                <PriorityIndicator priority={issue.priority} />
              </div>

              <button
                type="button"
                onClick={() => toggleUpvote(issue.id)}
                aria-pressed={issue.upvotedByUser}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                  issue.upvotedByUser
                    ? 'border-cyan-500/60 bg-cyan-500/15 text-cyan-200'
                    : 'border-slate-700 bg-[#0D1628] text-slate-200 hover:border-cyan-500/40'
                }`}
              >
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {issue.upvotedByUser ? 'Confirmed' : 'Confirm Issue'} ({issue.upvotes})
                </span>
              </button>
            </div>
          </header>

          {/* Evidence Image */}
          {(() => {
            const resolvedImage = resolveIssueImage(issue);
            return (
              <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#0D1628]">
                <ImageWithFallback
                  src={resolvedImage.src}
                  fallbackSrc={resolvedImage.fallbackSrc}
                  isFallback={resolvedImage.isFallback}
                  showFallbackBadge
                  alt={issue.title}
                  category={issue.category}
                  fallbackTitle={`${issue.category} · ${issue.address}`}
                  containerClassName="relative aspect-[16/10] w-full overflow-hidden bg-[#0A1324]"
                  className="h-full w-full object-cover"
                />
              </div>
            );
          })()}

          {/* Field Description */}
          <section className="rounded-xl border border-slate-800/90 bg-[#0D1628] p-6">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Field Description
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {issue.description}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-6 border-t border-slate-800/80 pt-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                <span>{issue.address}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>Submitted by {issue.reporterName}</span>
              </span>
            </div>
          </section>

          {/* Community Notes & Field Comments */}
          <section className="rounded-xl border border-slate-800/90 bg-[#0D1628] p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="inline-flex items-center gap-2 font-display text-lg font-semibold text-slate-100">
                <MessageSquare className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                <span>Community Notes & Crew Replies</span>
              </h2>
              <span className="font-mono text-xs text-slate-400 tabular-nums">
                {issue.comments.length} {issue.comments.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            {issue.comments.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">
                No field observations yet. Add a local update below.
              </p>
            ) : (
              <ul className="mt-5 divide-y divide-slate-800/80">
                {issue.comments.map((comment) => (
                  <li key={comment.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-200">
                        {comment.author}{' '}
                        <span className="font-normal text-slate-500">· {comment.role}</span>
                      </span>
                      <span className="text-slate-500">{comment.timestamp}</span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                      {comment.text}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <form
              onSubmit={handleCommentSubmit}
              className="mt-6 space-y-3 border-t border-slate-800/80 pt-5"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  placeholder="Your name (optional)"
                  aria-label="Your name"
                  className="rounded-lg border border-slate-700/90 bg-[#070D19] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add an on-site observation or status update..."
                  aria-label="Field observation comment"
                  className="sm:col-span-2 rounded-lg border border-slate-700/90 bg-[#070D19] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                />
              </div>
              {commentError && <p className="text-xs text-rose-400">{commentError}</p>}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap"
                >
                  Post Update
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right Column: Dispatch Metadata, Sector Map & Timeline */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-800/90 bg-[#0D1628] p-6">
            <h2 className="font-display text-base font-semibold text-slate-100">
              Municipal Dispatch Summary
            </h2>

            <dl className="mt-4 divide-y divide-slate-800/80 text-sm">
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-400">Assigned Crew</dt>
                <dd className="inline-flex items-center gap-1.5 font-medium text-slate-100">
                  <Wrench className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  <span>{issue.assignedCrew}</span>
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-400">Target SLA Window</dt>
                <dd className="inline-flex items-center gap-1.5 font-mono text-slate-100 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>{issue.slaHours} hrs</span>
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-400">Ward / District</dt>
                <dd className="font-medium text-slate-200">{issue.district}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-slate-400">Sector Coordinates</dt>
                <dd className="font-mono text-cyan-300 tabular-nums">
                  {issue.coordinates.x}E / {issue.coordinates.y}N
                </dd>
              </div>
            </dl>
          </div>

          <CivicDistrictMap
            mode="single"
            issues={[issue]}
            selectedIssueId={issue.id}
            heightClass="h-[240px]"
          />

          {/* Resolution Timeline */}
          <div className="rounded-xl border border-slate-800/90 bg-[#0D1628] p-6">
            <h2 className="font-display text-base font-semibold text-slate-100">
              Resolution Activity Timeline
            </h2>

            <ol className="mt-5 space-y-5">
              {issue.timeline.map((entry, idx) => (
                <li key={`${entry.stage}-${idx}`} className="relative pl-6">
                  {idx < issue.timeline.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[7px] top-4 h-full w-px bg-slate-800"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#0D1628] ${
                      idx === issue.timeline.length - 1 ? 'bg-cyan-400' : 'bg-slate-600'
                    }`}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-100">{entry.stage}</span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {entry.timestamp}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{entry.actor}</p>
                  {entry.note && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {entry.note}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
