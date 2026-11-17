import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Upload, X, ArrowRight, AlertTriangle } from 'lucide-react';
import {
  DISTRICTS,
  ISSUE_CATEGORIES,
  ISSUE_PRIORITIES,
  SAMPLE_PHOTO_PRESETS,
} from '../data/sampleIssues';
import { useIssues } from '../context/IssuesContext';
import CivicDistrictMap from '../components/CivicDistrictMap';
import SampleDataNotice from '../components/SampleDataNotice';

export default function ReportIssuePage() {
  const { addIssue } = useIssues();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(ISSUE_CATEGORIES[0]);
  const [priority, setPriority] = useState('High');
  const [district, setDistrict] = useState(DISTRICTS[0]);
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterEmail, setReporterEmail] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [coordinates, setCoordinates] = useState({ x: 50, y: 50 });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedIssue, setSubmittedIssue] = useState(null);

  const handleMapPick = (loc) => {
    setCoordinates({ x: loc.x, y: loc.y });
    setDistrict(loc.district);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const nextErrors = {};
    if (title.trim().length < 6) {
      nextErrors.title = 'Please enter a concise issue title (at least 6 characters).';
    }
    if (address.trim().length < 4) {
      nextErrors.address = 'Please provide a street address or nearest intersection.';
    }
    if (description.trim().length < 15) {
      nextErrors.description = 'Please describe the hazard or defect (at least 15 characters).';
    }
    if (reporterEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail.trim())) {
      nextErrors.reporterEmail = 'Please enter a valid email address or leave this field blank.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const created = await addIssue({
        title,
        category,
        priority,
        district,
        address,
        description,
        reporterName,
        imageUrl,
        coordinates,
      });
      setSubmittedIssue(created);
    } catch (err) {
      setSubmitError(
        err?.message ||
          'Unable to submit your report to the database. Please verify your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setTitle('');
    setAddress('');
    setDescription('');
    setReporterName('');
    setReporterEmail('');
    setImageUrl('');
    setErrors({});
    setSubmitError('');
    setSubmittedIssue(null);
  };

  if (submittedIssue) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8">
          <SampleDataNotice compact />
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[#0D1628] p-8">
          <div className="flex items-center gap-3 text-emerald-300">
            <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
            <span className="font-mono text-sm font-semibold tabular-nums">
              {submittedIssue.id} · Saved to SpotFix Database
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold tracking-tight text-slate-50">
            {submittedIssue.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            Your report has been persisted to Supabase PostgreSQL under{' '}
            <strong className="text-slate-100">{submittedIssue.district}</strong> at{' '}
            <strong className="text-slate-100">{submittedIssue.address}</strong>.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:grid-cols-3">
            <div>
              <span className="block text-slate-500">Category</span>
              <span className="mt-1 block font-medium text-slate-200">{submittedIssue.category}</span>
            </div>
            <div>
              <span className="block text-slate-500">Priority</span>
              <span className="mt-1 block font-medium text-slate-200">{submittedIssue.priority}</span>
            </div>
            <div>
              <span className="block text-slate-500">Coordinates</span>
              <span className="mt-1 block font-mono text-cyan-300 tabular-nums">
                {submittedIssue.coordinates.x}E / {submittedIssue.coordinates.y}N
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to={`/issues/${submittedIssue.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap"
            >
              <span>Inspect Issue Details</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/explore"
              className="inline-flex items-center rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-cyan-500/50 hover:text-cyan-200 transition-colors whitespace-nowrap"
            >
              Browse Explore Issues
            </Link>
            <button
              type="button"
              onClick={handleResetForm}
              className="text-sm font-medium text-slate-400 hover:text-slate-200 transition-colors"
            >
              Submit Another Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-50">
            Report a Civic Issue
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Document a roadway hazard, outage, drainage blockage, or public space repair. Submitted reports are saved persistently to Supabase and appear in Explore Issues and Issue Details.
          </p>
        </div>
        <SampleDataNotice compact />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Intake Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 rounded-xl border border-slate-800/90 bg-[#0D1628] p-6 sm:p-8 lg:col-span-7"
        >
          <div>
            <label htmlFor="issue-title" className="block text-sm font-medium text-slate-200">
              Issue Title <span className="text-cyan-400">*</span>
            </label>
            <input
              id="issue-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Collapsed catch basin grate at 5th & Pine"
              className="mt-2 w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
            />
            {errors.title && <p className="mt-1.5 text-xs text-rose-400">{errors.title}</p>}
          </div>

          {/* Category Buttons */}
          <div>
            <span className="block text-sm font-medium text-slate-200">
              Infrastructure Category
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {ISSUE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                    category === cat
                      ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                      : 'border-slate-700/80 bg-[#070D19] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Priority + District */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <span className="block text-sm font-medium text-slate-200">
                Severity / Priority
              </span>
              <div className="mt-2 grid grid-cols-4 gap-1.5 rounded-lg border border-slate-800 bg-[#070D19] p-1">
                {ISSUE_PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                      priority === p
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="issue-district" className="block text-sm font-medium text-slate-200">
                Municipal District
              </label>
              <select
                id="issue-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              >
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="issue-address" className="block text-sm font-medium text-slate-200">
              Street Address or Nearest Intersection <span className="text-cyan-400">*</span>
            </label>
            <input
              id="issue-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., 210 Civic Blvd & Oak St"
              className="mt-2 w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
            />
            {errors.address && <p className="mt-1.5 text-xs text-rose-400">{errors.address}</p>}
          </div>

          <div>
            <label htmlFor="issue-description" className="block text-sm font-medium text-slate-200">
              Condition & Safety Notes <span className="text-cyan-400">*</span>
            </label>
            <textarea
              id="issue-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe dimensions, obstruction level, pedestrian or traffic impact, and nearby landmarks."
              className="mt-2 w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-rose-400">{errors.description}</p>
            )}
          </div>

          {/* Photo Upload & Sample Presets */}
          <div className="space-y-3 border-t border-slate-800/80 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-200">
                Field Photo (Optional)
              </span>
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-300"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove photo</span>
                </button>
              )}
            </div>

            {imageUrl ? (
              <div className="overflow-hidden rounded-lg border border-slate-700 bg-[#070D19]">
                <img
                  src={imageUrl}
                  alt="Attached field preview"
                  className="h-44 w-full object-cover"
                />
              </div>
            ) : (
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-700 bg-[#070D19]/70 px-4 py-6 text-center hover:border-cyan-500/50 transition-colors">
                <Upload className="h-5 w-5 text-cyan-400" aria-hidden="true" />
                <span className="mt-2 text-xs font-medium text-slate-200">
                  Upload a local image from your device
                </span>
                <span className="mt-1 text-[11px] text-slate-500">
                  Local preview only — photo upload storage deferred to a later phase
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            )}

            <div>
              <p className="text-xs text-slate-400">Or attach a sample inspection photo:</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {SAMPLE_PHOTO_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                      imageUrl === preset.url
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-700/80 bg-[#070D19] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reporter Contact */}
          <div className="grid grid-cols-1 gap-5 border-t border-slate-800/80 pt-5 sm:grid-cols-2">
            <div>
              <label htmlFor="reporter-name" className="block text-sm font-medium text-slate-200">
                Your Name (Optional)
              </label>
              <input
                id="reporter-name"
                type="text"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Defaults to Community Member"
                className="mt-2 w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
            </div>

            <div>
              <label htmlFor="reporter-email" className="block text-sm font-medium text-slate-200">
                Notification Email (Optional)
              </label>
              <input
                id="reporter-email"
                type="email"
                value={reporterEmail}
                onChange={(e) => setReporterEmail(e.target.value)}
                placeholder="name@example.org"
                className="mt-2 w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
              {errors.reporterEmail && (
                <p className="mt-1.5 text-xs text-rose-400">{errors.reporterEmail}</p>
              )}
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-4 pt-2">
            <Link
              to="/explore"
              className="text-sm font-medium text-slate-400 hover:text-slate-200 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              {isSubmitting ? 'Submitting Report...' : 'Submit Civic Report'}
            </button>
          </div>
        </form>

        {/* Right Column: Interactive Location Pin Picker */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-slate-800/90 bg-[#0D1628] p-6">
            <h2 className="font-display text-lg font-semibold text-slate-100">
              Pinpoint Incident Sector
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Click on the municipal grid below to position the issue pin and automatically match the nearest district.
            </p>

            <div className="mt-4">
              <CivicDistrictMap
                mode="picker"
                pickerCoords={coordinates}
                onPickLocation={handleMapPick}
                heightClass="h-[310px]"
              />
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
              <span>Matched District:</span>
              <span className="font-medium text-cyan-300">{district}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-[#0D1628] p-6">
            <h3 className="font-display text-base font-semibold text-slate-100">
              Intake Guidelines
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-400">
              <li>
                <strong className="text-slate-200">Emergency Safety:</strong> For downed live power lines or active gas leaks, contact municipal emergency dispatch directly.
              </li>
              <li>
                <strong className="text-slate-200">Target SLA Windows:</strong> Critical hazards target 24-hour triage; standard maintenance routes within 48–72 hours.
              </li>
              <li>
                <strong className="text-slate-200">Persistent Storage:</strong> Reports submitted here are stored in Supabase PostgreSQL and remain visible across browser refreshes.
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
