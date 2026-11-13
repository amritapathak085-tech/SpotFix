import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HERO_IMAGE } from '../data/sampleIssues';
import { useIssues } from '../context/IssuesContext';
import ImageWithFallback from '../components/ImageWithFallback';
import IssueCard from '../components/IssueCard';
import SampleDataNotice from '../components/SampleDataNotice';

const WORKFLOW_STEPS = [
  {
    num: '01.',
    title: 'Pinpoint Location & Field Evidence',
    body: 'Log exact street intersections, drop a coordinate pin on the district grid, and attach inspection photos directly from any desktop or mobile browser.',
    span: 'lg:col-span-7',
  },
  {
    num: '02.',
    title: 'Automated District Routing',
    body: 'Reports are categorized by infrastructure type—roadways, lighting, storm drainage, parks, or signals—and routed to the responsible municipal ward.',
    span: 'lg:col-span-5',
  },
  {
    num: '03.',
    title: 'Transparent Crew Dispatch',
    body: 'Track every status transition from initial intake through field crew assignment and SLA target windows without opaque ticket queues.',
    span: 'lg:col-span-5',
  },
  {
    num: '04.',
    title: 'Community Confirmation & Closure',
    body: 'Neighbors can corroborate active hazards with upvotes, add field observations, and verify completed repairs once crews finish on site.',
    span: 'lg:col-span-7',
  },
];

export default function HomePage() {
  const { issues } = useIssues();

  const openCount = issues.filter((i) => i.status !== 'Resolved').length;
  const dispatchedCount = issues.filter((i) => i.status === 'Dispatched').length;
  const resolvedCount = issues.filter((i) => i.status === 'Resolved').length;
  const featuredIssues = issues.slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <div className="mb-8">
        <SampleDataNotice compact />
      </div>

      {/* Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-xs font-semibold tracking-wide text-cyan-300">
            Civic Infrastructure Reporting · Municipal District Portal
          </p>
          <h1
            className="mt-3 font-display font-bold tracking-tight text-slate-50"
            style={{
              fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
              lineHeight: 1.08,
              textWrap: 'balance',
            }}
          >
            Spot local street hazards. Track every repair to resolution.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
            SpotFix connects neighborhood residents with municipal public works teams. Submit street-level reports in under a minute, inspect district repair queues, and follow verified crew progress.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <span>Report an Issue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-200 hover:text-cyan-300 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:underline"
            >
              <span>Explore active reports</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-full min-h-[280px] overflow-hidden rounded-xl border border-slate-800/90 bg-[#0D1628]">
            <ImageWithFallback
              src={HERO_IMAGE}
              alt="Civic boulevard and municipal transit intersection at twilight"
              fallbackTitle="Civic Boulevard Infrastructure Corridor"
              containerClassName="relative h-full w-full"
              className="h-full w-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070D19]/90 via-[#070D19]/25 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 p-5 text-xs text-slate-200">
              <span className="font-medium">
                Civic Boulevard Corridor · Metro Operations
              </span>
              <span className="font-mono text-cyan-300 tabular-nums">
                6 Municipal Districts Covered
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Civic Proof Strip (Sample Data Metrics) */}
      <section
        aria-label="Sample Municipal Overview Metrics"
        className="mt-10 grid grid-cols-2 divide-y divide-slate-800/80 overflow-hidden rounded-xl border border-slate-800/90 bg-[#0D1628] sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="p-5">
          <p className="text-xs text-slate-400">Open Sample Reports</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-slate-50 tabular-nums">
            {openCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across 5 civic categories</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-400">Crews Dispatched</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-amber-300 tabular-nums">
            {dispatchedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Active field units assigned</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-400">Resolved in Sample Set</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-emerald-300 tabular-nums">
            {resolvedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Verified within SLA window</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-400">Sample Median Dispatch</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold text-cyan-300 tabular-nums">
            18 hrs
          </p>
          <p className="mt-1 text-xs text-slate-500">Intake to field triage</p>
        </div>
      </section>

      {/* 01-04 Workflow Capabilities Grid */}
      <section className="mt-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              How SpotFix coordinates civic repairs
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              One structured workflow linking neighborhood reporting, public issue mapping, and municipal operations triage.
            </p>
          </div>
          <Link
            to="/admin"
            className="text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap"
          >
            Open Admin Console →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {WORKFLOW_STEPS.map((step) => (
            <div
              key={step.num}
              className={`${step.span} rounded-xl border border-slate-800/90 bg-[#0D1628] p-6`}
            >
              <span className="font-mono text-sm font-semibold text-cyan-400 tabular-nums">
                {step.num}
              </span>
              <h3 className="mt-2 font-display text-lg font-semibold text-slate-100">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Sample Civic Reports */}
      <section className="mt-16">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              Recent neighborhood reports
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Sample municipal issues currently tracked in this browser session.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap"
          >
            <span>View all {issues.length} sample issues</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredIssues.map((issue) => (
            <IssueCard key={issue.id} issue={issue} />
          ))}
        </div>
      </section>

      {/* Bottom Conversion Strip */}
      <section className="mt-16 flex flex-col items-start justify-between gap-6 rounded-xl border border-slate-800/90 bg-[#0D1628] p-8 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-50 sm:text-2xl">
            Notice a damaged road, outage, or blocked drain?
          </h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Log a new sample report to see it appear immediately in Explore Issues and the Admin Dashboard.
          </p>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
        >
          <span>Submit a Report</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
