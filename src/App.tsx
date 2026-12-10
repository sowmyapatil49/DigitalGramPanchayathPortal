import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { AuthPage } from './components/AuthPage';
import { CitizenProfilePage } from './components/CitizenProfilePage';
import { ComplaintsPage } from './components/ComplaintsPage';
import { HomePage } from './components/HomePage';
import { NoticesPage } from './components/NoticesPage';
import { PortalHeader } from './components/PortalHeader';
import { ServicesPage } from './components/ServicesPage';
import { VillageAndSchemesPage } from './components/VillageAndSchemesPage';
import type {
  CertificateApplication,
  CertificateType,
  ComplaintRecord,
  PortalPage,
  PublicOverviewResponse,
  SafeCitizen,
} from './types';

export default function App() {
  const [activePage, setActivePage] = useState<PortalPage>('home');
  const [selectedService, setSelectedService] =
    useState<CertificateType>('Birth Certificate');

  const [overview, setOverview] = useState<PublicOverviewResponse | null>(null);
  const [overviewError, setOverviewError] = useState<string | null>(null);

  // Auth tokens kept strictly in React memory (never localStorage/sessionStorage)
  const [citizenToken, setCitizenToken] = useState<string | null>(null);
  const [citizen, setCitizen] = useState<SafeCitizen | null>(null);
  const [applications, setApplications] = useState<CertificateApplication[]>([]);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);

  const [adminToken, setAdminToken] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      const data = await api.getOverview();
      setOverview(data);
      setOverviewError(null);
    } catch (err) {
      setOverviewError(
        err instanceof Error ? err.message : 'Unable to connect to Panchayat portal server.'
      );
    }
  }, []);

  const loadCitizenRecords = useCallback(async (token: string) => {
    try {
      const [appsRes, cmpRes] = await Promise.all([
        api.getCitizenApplications(token),
        api.getCitizenComplaints(token),
      ]);
      setApplications(appsRes.applications);
      setComplaints(cmpRes.complaints);
    } catch {
      // Handled gracefully if session expires
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleNavigate = (page: PortalPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCitizenAuth = (token: string, loggedCitizen: SafeCitizen) => {
    setAdminToken(null);
    setCitizenToken(token);
    setCitizen(loggedCitizen);
    loadCitizenRecords(token);
    loadOverview();
    handleNavigate('profile');
  };

  const handleAdminAuth = (token: string) => {
    setCitizenToken(null);
    setCitizen(null);
    setApplications([]);
    setComplaints([]);
    setAdminToken(token);
    handleNavigate('admin');
  };

  const handleCitizenLogout = () => {
    setCitizenToken(null);
    setCitizen(null);
    setApplications([]);
    setComplaints([]);
    handleNavigate('home');
  };

  const handleAdminLogout = () => {
    setAdminToken(null);
    handleNavigate('home');
  };

  if (overviewError && !overview) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="max-w-md w-full border border-slate-200 rounded-lg bg-white p-6 space-y-4">
          <h1 className="text-lg font-display font-bold text-slate-900">
            Unable to Load Gram Panchayat Portal
          </h1>
          <p className="text-sm text-slate-600">{overviewError}</p>
          <button
            type="button"
            onClick={loadOverview}
            className="px-4 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-md cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <PortalHeader
        activePage={activePage}
        onNavigate={handleNavigate}
        citizen={citizen}
        isAdmin={Boolean(adminToken)}
      />

      <main className="flex-1">
        {!overview ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-sm text-slate-500">
            Loading Sundarpur Gram Panchayat Portal...
          </div>
        ) : (
          <>
            {activePage === 'home' && (
              <HomePage
                overview={overview}
                onNavigate={handleNavigate}
                onSelectService={setSelectedService}
              />
            )}

            {activePage === 'services' && (
              <ServicesPage
                citizen={citizen}
                citizenToken={citizenToken}
                selectedService={selectedService}
                onSelectService={setSelectedService}
                applications={applications}
                demoReferences={overview.demoReferences.applications}
                onApplicationSubmitted={(app) => {
                  setApplications((prev) => [app, ...prev]);
                  loadOverview();
                }}
              />
            )}

            {activePage === 'complaints' && (
              <ComplaintsPage
                citizen={citizen}
                citizenToken={citizenToken}
                complaints={complaints}
                recentPublicResolutions={overview.recentPublicResolutions}
                demoReferences={overview.demoReferences.complaints}
                onComplaintSubmitted={(cmp) => {
                  setComplaints((prev) => [cmp, ...prev]);
                  loadOverview();
                }}
              />
            )}

            {activePage === 'village' && (
              <VillageAndSchemesPage
                village={overview.village}
                schemes={overview.schemes}
              />
            )}

            {activePage === 'notices' && <NoticesPage notices={overview.notices} />}

            {activePage === 'auth' && (
              <AuthPage
                initialMode="login"
                onCitizenAuthenticated={handleCitizenAuth}
                onAdminAuthenticated={handleAdminAuth}
              />
            )}

            {activePage === 'admin-login' && (
              <AuthPage
                initialMode="admin"
                onCitizenAuthenticated={handleCitizenAuth}
                onAdminAuthenticated={handleAdminAuth}
              />
            )}

            {activePage === 'profile' && citizen && citizenToken && (
              <CitizenProfilePage
                citizen={citizen}
                citizenToken={citizenToken}
                applications={applications}
                complaints={complaints}
                onProfileUpdated={(updated) => setCitizen(updated)}
                onLogout={handleCitizenLogout}
                onNavigate={handleNavigate}
              />
            )}

            {activePage === 'profile' && !citizen && (
              <AuthPage
                initialMode="login"
                onCitizenAuthenticated={handleCitizenAuth}
                onAdminAuthenticated={handleAdminAuth}
              />
            )}

            {activePage === 'admin' && adminToken && (
              <AdminDashboardPage
                adminToken={adminToken}
                onAdminLogout={handleAdminLogout}
                onPublicDataChanged={loadOverview}
              />
            )}

            {activePage === 'admin' && !adminToken && (
              <AuthPage
                initialMode="admin"
                onCitizenAuthenticated={handleCitizenAuth}
                onAdminAuthenticated={handleAdminAuth}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs text-slate-600">
          <div className="space-y-1">
            <p className="font-display font-bold text-sm text-blue-900">
              Sundarpur Gram Panchayat
            </p>
            <p>
              Kanakpura Development Block, Vikasnagar District, Karnataka — 562114
            </p>
            <p className="text-slate-500">
              Community Project Demonstration Portal · Sample demo data only (applications are not sent to an actual government department)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-medium text-slate-700">
            <button
              type="button"
              onClick={() => handleNavigate('services')}
              className="hover:text-blue-900 cursor-pointer"
            >
              Certificates
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('complaints')}
              className="hover:text-blue-900 cursor-pointer"
            >
              Grievances
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('village')}
              className="hover:text-blue-900 cursor-pointer"
            >
              Village & Schemes
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('notices')}
              className="hover:text-blue-900 cursor-pointer"
            >
              Notices
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('auth')}
              className="hover:text-blue-900 cursor-pointer"
            >
              Citizen Login
            </button>
            <button
              type="button"
              onClick={() => handleNavigate(adminToken ? 'admin' : 'admin-login')}
              className="hover:text-blue-900 font-semibold text-blue-800 cursor-pointer"
            >
              Admin Login
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
