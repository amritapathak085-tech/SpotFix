import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedAdminRoute({ children }) {
  const { session, isAdmin, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div
          aria-busy="true"
          aria-label="Verifying administrator session"
          className="space-y-4"
        >
          <div className="h-10 w-64 animate-pulse rounded-lg bg-[#0D1628]" />
          <div className="h-64 animate-pulse rounded-xl border border-slate-800/90 bg-[#0D1628]" />
        </div>
      </div>
    );
  }

  if (!session || !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
}
