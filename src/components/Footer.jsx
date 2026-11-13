import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#060B16] text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <Link
              to="/"
              className="font-display inline-flex items-center gap-2 text-base font-bold tracking-tight text-slate-100"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="text-cyan-400"
              >
                <path
                  d="M12 2C7.58 2 4 5.58 4 10c0 5.25 6.4 11.15 7.5 12.12a.75.75 0 0 0 1 0C13.6 21.15 20 15.25 20 10c0-4.42-3.58-8-8-8Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <circle cx="12" cy="10" r="2.75" fill="currentColor" />
              </svg>
              <span>SpotFix</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Browser-based civic infrastructure reporting and municipal repair tracking. Built for transparent citizen-to-crew coordination.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-sm font-semibold text-slate-200">
              Platform Pages
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-cyan-300 transition-colors">
                  Home Overview
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-cyan-300 transition-colors">
                  Explore Issues
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-cyan-300 transition-colors">
                  Report an Issue
                </Link>
              </li>
              <li>
                <Link to="/issues/SF-2048" className="hover:text-cyan-300 transition-colors">
                  Sample Issue Details
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-cyan-300 transition-colors">
                  Admin Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-display text-sm font-semibold text-slate-200">
              Stage 1 Preview Notice
            </h3>
            <p className="text-sm leading-relaxed text-slate-400">
              This frontend preview uses clearly labelled sample municipal records and in-browser session state. No external database or backend API is connected yet.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>SpotFix Civic Infrastructure Portal · Frontend Preview</p>
          <p>Sample Demonstration Dataset · Local Browser Session</p>
        </div>
      </div>
    </footer>
  );
}
