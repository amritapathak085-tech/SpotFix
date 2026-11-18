import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, LayoutGrid, Map as MapIcon, ArrowUpRight, ThumbsUp } from 'lucide-react';
import {
  DISTRICTS,
  ISSUE_CATEGORIES,
  ISSUE_STATUSES,
} from '../data/sampleIssues';
import { useIssues } from '../context/IssuesContext';
import { resolveIssueImage } from '../utils/issueImage';
import ImageWithFallback from '../components/ImageWithFallback';
import IssueCard from '../components/IssueCard';
import CivicDistrictMap from '../components/CivicDistrictMap';
import SampleDataNotice from '../components/SampleDataNotice';
import { PriorityIndicator, StatusIndicator } from '../components/StatusIndicator';

const PRIORITY_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 };

export default function ExploreIssuesPage() {
  const { issues, isLoading, toggleUpvote } = useIssues();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [mapSelectedId, setMapSelectedId] = useState(issues[0]?.id || null);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = issues.filter((issue) => {
      if (selectedStatus !== 'All' && issue.status !== selectedStatus) return false;
      if (selectedCategory !== 'All' && issue.category !== selectedCategory) return false;
      if (selectedDistrict !== 'All' && issue.district !== selectedDistrict) return false;
      if (q) {
        const hay = `${issue.id} ${issue.title} ${issue.address} ${issue.description} ${issue.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'upvotes') return b.upvotes - a.upvotes;
      if (sortBy === 'priority') {
        return (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
      }
      return new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime();
    });
  }, [issues, searchQuery, selectedStatus, selectedCategory, selectedDistrict, sortBy]);

  const activeMapIssue =
    filteredIssues.find((i) => i.id === mapSelectedId) || filteredIssues[0] || null;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedStatus('All');
    setSelectedCategory('All');
    setSelectedDistrict('All');
    setSortBy('newest');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-50">
            Explore Civic Issues
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Filter neighborhood infrastructure reports by status, category, or district, corroborate issues with upvotes, or switch to the sector map.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="inline-flex self-start rounded-lg border border-slate-800 bg-[#0D1628] p-1">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'grid'
                ? 'bg-cyan-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-slate-100'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Grid View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              viewMode === 'map'
                ? 'bg-cyan-500 text-slate-950 font-semibold'
                : 'text-slate-300 hover:text-slate-100'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Map + List</span>
          </button>
        </div>
      </div>

      <div className="mb-6">
        <SampleDataNotice compact />
      </div>

      {/* Filter & Search Toolbar */}
      <section
        aria-label="Filter civic reports"
        className="mb-8 space-y-4 rounded-xl border border-slate-800/90 bg-[#0D1628] p-5"
      >
        {/* Status Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-800 bg-[#070D19] p-1">
            {['All', ...ISSUE_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatus(status)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedStatus === status
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <span className="font-mono text-xs text-slate-400 tabular-nums">
            Showing {filteredIssues.length} of {issues.length} issues
          </span>
        </div>

        {/* Search + Dropdowns */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, street, or keyword..."
              aria-label="Search civic issues"
              className="w-full rounded-lg border border-slate-700/90 bg-[#070D19] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
            >
              <option value="All">All Categories</option>
              {ISSUE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by district"
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
            >
              <option value="All">All Districts</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Sort issues"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
            >
              <option value="newest">Newest First</option>
              <option value="upvotes">Most Upvoted</option>
              <option value="priority">Highest Priority</option>
            </select>
          </div>
        </div>
      </section>

      {/* Loading / Empty State */}
      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Loading civic reports"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-[380px] animate-pulse rounded-xl border border-slate-800/90 bg-[#0D1628]"
            />
          ))}
        </div>
      ) : filteredIssues.length === 0 ? (
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1628] px-6 py-16 text-center">
          <h2 className="font-display text-lg font-semibold text-slate-100">
            No matching reports found
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Adjust your category, status, or search keywords to inspect other civic issues.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <CivicDistrictMap
              mode="explore"
              issues={filteredIssues}
              selectedIssueId={activeMapIssue?.id}
              onSelectIssue={(issue) => setMapSelectedId(issue.id)}
              heightClass="h-[440px]"
            />

            {activeMapIssue && (() => {
              const previewImage = resolveIssueImage(activeMapIssue);
              return (
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800/90 bg-[#0D1628] p-5 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 items-center gap-4">
                    <Link
                      to={`/issues/${activeMapIssue.id}`}
                      className="block h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-[#0A1324]"
                    >
                      <ImageWithFallback
                        src={previewImage.src}
                        fallbackSrc={previewImage.fallbackSrc}
                        isFallback={previewImage.isFallback}
                        alt={activeMapIssue.title}
                        category={activeMapIssue.category}
                        fallbackTitle={activeMapIssue.category}
                        containerClassName="relative h-full w-full overflow-hidden bg-[#0A1324]"
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                          {activeMapIssue.id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{activeMapIssue.district}</span>
                      </div>
                      <h2 className="mt-1 truncate font-display text-base font-semibold text-slate-100">
                        {activeMapIssue.title}
                      </h2>
                      <div className="mt-2 flex items-center gap-3">
                        <StatusIndicator status={activeMapIssue.status} />
                        <span className="text-slate-700">/</span>
                        <PriorityIndicator priority={activeMapIssue.priority} compact />
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/issues/${activeMapIssue.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Inspect Report</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              );
            })()}
          </div>

          <div className="space-y-3 lg:col-span-5">
            {filteredIssues.map((issue) => {
              const isSelected = activeMapIssue?.id === issue.id;
              const listImage = resolveIssueImage(issue);
              return (
                <div
                  key={issue.id}
                  onClick={() => setMapSelectedId(issue.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setMapSelectedId(issue.id);
                    }
                  }}
                  className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                    isSelected
                      ? 'border-cyan-400/70 bg-[#111E36]'
                      : 'border-slate-800/90 bg-[#0D1628] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-800 bg-[#0A1324]">
                      <ImageWithFallback
                        src={listImage.src}
                        fallbackSrc={listImage.fallbackSrc}
                        isFallback={listImage.isFallback}
                        alt={issue.title}
                        category={issue.category}
                        fallbackTitle={issue.category}
                        containerClassName="relative h-full w-full overflow-hidden bg-[#0A1324]"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                        <span className="truncate font-mono font-medium text-cyan-300 tabular-nums">
                          {issue.id} · {issue.category}
                        </span>
                        <StatusIndicator status={issue.status} />
                      </div>
                      <h3 className="mt-1.5 line-clamp-2 font-display text-sm font-semibold text-slate-100">
                        {issue.title}
                      </h3>
                      <p className="mt-1 truncate text-xs text-slate-400">{issue.address}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-slate-800/70 pt-2.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleUpvote(issue.id);
                      }}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs tabular-nums ${
                        issue.upvotedByUser
                          ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-700 text-slate-300 hover:text-slate-100'
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" aria-hidden="true" />
                      <span>{issue.upvotes}</span>
                    </button>

                    <div className="flex items-center gap-3">
                      {listImage.isFallback && (
                        <span className="text-[11px] text-slate-500">
                          Category image
                        </span>
                      )}
                      <Link
                        to={`/issues/${issue.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                      >
                        Open Details →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
