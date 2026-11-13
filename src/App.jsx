import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { IssuesProvider } from './context/IssuesContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ReportIssuePage from './pages/ReportIssuePage';
import ExploreIssuesPage from './pages/ExploreIssuesPage';
import IssueDetailsPage from './pages/IssueDetailsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <IssuesProvider>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-[#070D19] text-slate-100">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/report" element={<ReportIssuePage />} />
              <Route path="/explore" element={<ExploreIssuesPage />} />
              <Route path="/issues/:id" element={<IssueDetailsPage />} />
              <Route path="/issues" element={<Navigate to="/issues/SF-2048" replace />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </IssuesProvider>
    </BrowserRouter>
  );
}
