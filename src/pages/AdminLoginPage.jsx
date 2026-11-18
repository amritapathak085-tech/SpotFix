import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const {
    session,
    isAdmin,
    authLoading,
    authError,
    isSupabaseConfigured,
    signInAdmin,
    clearAuthError,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && session && isAdmin) {
    return <Navigate to={redirectTarget} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    clearAuthError();

    if (!email.trim() || !password) {
      setFormError('Please enter both your administrator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await signInAdmin(email, password);
      if (result.ok) {
        navigate(redirectTarget, { replace: true });
      } else {
        setFormError(result.error || 'Authentication failed.');
      }
    } catch (err) {
      setFormError(err?.message || 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const displayError = formError || authError;

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-300 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to Explore Issues</span>
      </Link>

      <div className="mt-6 rounded-xl border border-slate-800/90 bg-[#0D1628] p-6 sm:p-8">
        <div className="flex items-center gap-2.5 text-cyan-300">
          <Lock className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span className="font-mono text-xs font-semibold tracking-wide">
            Municipal Operations Access
          </span>
        </div>

        <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-slate-50">
          Admin Sign In
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Sign in with an authorized SpotFix administrator account to triage database reports, assign crews, and update repair statuses.
        </p>

        {!isSupabaseConfigured && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-amber-500/35 bg-amber-950/25 px-4 py-3 text-xs text-amber-200"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              Supabase environment variables are not configured. Set{' '}
              <span className="font-mono">VITE_SUPABASE_URL</span> and{' '}
              <span className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</span> in{' '}
              <span className="font-mono">.env</span> to enable admin login.
            </span>
          </div>
        )}

        {displayError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
            <span>{displayError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-slate-200"
            >
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@spotfix.local"
              disabled={!isSupabaseConfigured || submitting}
              className="mt-2 w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 disabled:opacity-50"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-slate-200"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              disabled={!isSupabaseConfigured || submitting}
              className="mt-2 w-full rounded-lg border border-slate-700/90 bg-[#070D19] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 disabled:opacity-50"
            />
          </div>

          <button
            type="submit"
            disabled={!isSupabaseConfigured || submitting || authLoading}
            className="w-full rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            {submitting ? 'Verifying Credentials...' : 'Sign In to Admin Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
