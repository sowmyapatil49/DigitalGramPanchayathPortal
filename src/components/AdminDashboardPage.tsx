import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Info, LogOut, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { api } from '../api';
import type {
  AdminDashboardResponse,
  ApplicationStatus,
  ComplaintStatus,
  NoticeCategory,
} from '../types';
import { StatusText } from './StatusText';

interface AdminDashboardPageProps {
  adminToken: string;
  onAdminLogout: () => void;
  onPublicDataChanged: () => void;
}

type AdminTab = 'overview' | 'applications' | 'complaints' | 'notices' | 'citizens';

export function AdminDashboardPage({
  adminToken,
  onAdminLogout,
  onPublicDataChanged,
}: AdminDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Filters & drafts for applications/complaints
  const [appFilter, setAppFilter] = useState<'All' | ApplicationStatus>('All');
  const [cmpFilter, setCmpFilter] = useState<'All' | ComplaintStatus>('All');
  const [appRemarks, setAppRemarks] = useState<Record<string, string>>({});
  const [cmpRemarks, setCmpRemarks] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  // New notice form
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeCategory, setNoticeCategory] = useState<NoticeCategory>('Public Notice');
  const [noticeDate, setNoticeDate] = useState('2026-12-22');
  const [noticeTime, setNoticeTime] = useState('');
  const [noticeVenue, setNoticeVenue] = useState('');
  const [noticeSummary, setNoticeSummary] = useState('');
  const [noticeImportant, setNoticeImportant] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAdminDashboard(adminToken);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleUpdateApplication = async (id: string, status: ApplicationStatus) => {
    setBusyId(id);
    setFeedback(null);
    setError(null);
    const remarks =
      appRemarks[id]?.trim() ||
      (status === 'Approved'
        ? 'Verified and approved by Sundarpur Panchayat Officer.'
        : status === 'Rejected'
        ? 'Application rejected. Please verify supporting documents at e-Seva desk.'
        : 'Application currently under Ward verification.');

    try {
      await api.updateApplicationStatus(adminToken, id, status, remarks);
      await loadDashboard();
      onPublicDataChanged();
      setFeedback(`Certificate application updated to ${status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update application.');
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateComplaint = async (id: string, status: ComplaintStatus) => {
    setBusyId(id);
    setFeedback(null);
    setError(null);
    const remarks =
      cmpRemarks[id]?.trim() ||
      `Status updated to ${status} by Sundarpur Panchayat Admin.`;

    try {
      await api.updateComplaintStatus(adminToken, id, status, remarks);
      await loadDashboard();
      onPublicDataChanged();
      setFeedback(`Complaint status updated to ${status}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update complaint.');
    } finally {
      setBusyId(null);
    }
  };

  const handlePublishNotice = async (e: FormEvent) => {
    e.preventDefault();
    setBusyId('new-notice');
    setFeedback(null);
    setError(null);
    try {
      await api.createNotice(adminToken, {
        title: noticeTitle.trim(),
        category: noticeCategory,
        date: noticeDate,
        meetingTime: noticeTime.trim() || undefined,
        venue: noticeVenue.trim() || undefined,
        summary: noticeSummary.trim(),
        isImportant: noticeImportant,
      });
      setNoticeTitle('');
      setNoticeTime('');
      setNoticeVenue('');
      setNoticeSummary('');
      setNoticeImportant(false);
      await loadDashboard();
      onPublicDataChanged();
      setFeedback('New announcement published to the village notice board.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish notice.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteNotice = async (id: string) => {
    setBusyId(id);
    setFeedback(null);
    setError(null);
    try {
      await api.deleteNotice(adminToken, id);
      await loadDashboard();
      onPublicDataChanged();
      setFeedback('Notice removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete notice.');
    } finally {
      setBusyId(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-sm text-slate-600">
        Loading Panchayat Admin Console...
      </div>
    );
  }

  const stats = data?.stats;
  const filteredApps =
    data?.applications.filter((a) => appFilter === 'All' || a.status === appFilter) ?? [];
  const filteredComplaints =
    data?.complaints.filter((c) => cmpFilter === 'All' || c.status === cmpFilter) ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Console Top Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-emerald-800">
            Sundarpur Gram Panchayat Administration
          </p>
          <h1 className="text-3xl font-display font-bold text-slate-900">
            Admin Management Dashboard
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={onAdminLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
        {(
          [
            { id: 'overview', label: 'Overview' },
            { id: 'applications', label: `Applications (${stats?.totalApplications ?? 0})` },
            { id: 'complaints', label: `Complaints (${stats?.totalComplaints ?? 0})` },
            { id: 'notices', label: `Notices (${stats?.totalNotices ?? 0})` },
            { id: 'citizens', label: `Citizens (${stats?.totalCitizens ?? 0})` },
          ] as Array<{ id: AdminTab; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-blue-900 font-semibold shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="border border-blue-200 bg-blue-50/60 rounded-lg p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
        <Info className="w-4 h-4 text-blue-800 mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-blue-950">Demo Administration Console:</strong> Records pre-loaded in this dashboard are sample demo data. Status updates and remarks save immediately to the local demo store for project evaluation.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}
      {feedback && (
        <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Tab 1: Overview & Statistics */}
      {activeTab === 'overview' && stats && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-lg bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            <div className="p-5">
              <p className="text-xs text-slate-500">Registered Citizens</p>
              <p className="mt-1 text-3xl font-display font-bold text-blue-900 tabular-nums">
                {stats.totalCitizens}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500">Pending / Review Certificates</p>
              <p className="mt-1 text-3xl font-display font-bold text-amber-700 tabular-nums">
                {stats.pendingApplications}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500">Approved Certificates</p>
              <p className="mt-1 text-3xl font-display font-bold text-emerald-800 tabular-nums">
                {stats.approvedApplications}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-slate-500">Open Complaints</p>
              <p className="mt-1 text-3xl font-display font-bold text-slate-900 tabular-nums">
                {stats.openComplaints}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-slate-200 rounded-lg bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-display font-bold text-slate-900">
                  Certificate Action Queue
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('applications')}
                  className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
                >
                  Manage all
                </button>
              </div>
              {data?.applications.length === 0 ? (
                <p className="text-sm text-slate-500">No certificate applications submitted yet.</p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {data?.applications.slice(0, 5).map((app) => (
                    <div key={app.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {app.certificateType}
                        </p>
                        <p className="text-xs text-slate-500">
                          <span className="font-mono">{app.referenceId}</span> · {app.applicantName} (Ward {app.ward})
                        </p>
                      </div>
                      <StatusText status={app.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border border-slate-200 rounded-lg bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-display font-bold text-slate-900">
                  Recent Village Complaints
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('complaints')}
                  className="text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
                >
                  Manage all
                </button>
              </div>
              {data?.complaints.length === 0 ? (
                <p className="text-sm text-slate-500">No complaints submitted yet.</p>
              ) : (
                <div className="divide-y divide-slate-200">
                  {data?.complaints.slice(0, 5).map((cmp) => (
                    <div key={cmp.id} className="py-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{cmp.subject}</p>
                        <p className="text-xs text-slate-500">
                          <span className="font-mono">{cmp.referenceId}</span> · {cmp.category} · Ward {cmp.ward}
                        </p>
                      </div>
                      <StatusText status={cmp.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Certificate Applications */}
      {activeTab === 'applications' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-display font-bold text-slate-900">
              Manage Certificate Applications
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Pending', 'Under Review', 'Approved', 'Rejected'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAppFilter(st)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                      appFilter === st
                        ? 'bg-blue-800 text-white border-blue-800'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <div className="border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-600 bg-slate-50">
              No certificate applications match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredApps.map((app) => (
                <div
                  key={app.id}
                  className="border border-slate-200 rounded-lg bg-white p-5 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-blue-900">
                          {app.referenceId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Submitted {app.submittedAt.slice(0, 10)}</span>
                        <span aria-hidden="true">·</span>
                        <span>Ward {app.ward}</span>
                        {app.isDemo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-blue-800">Demo Data</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-display font-bold text-slate-900 mt-0.5">
                        {app.certificateType} — {app.applicantName} ({app.applicantPhone})
                      </h3>
                      {app.applicantAddress && (
                        <p className="text-xs text-slate-600 mt-0.5">
                          Address: {app.applicantAddress}
                        </p>
                      )}
                    </div>
                    <StatusText status={app.status} />
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs bg-slate-50 p-3.5 rounded-md border border-slate-200">
                    {Object.entries(app.details).map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-slate-500 capitalize">
                          {k.replace(/([A-Z])/g, ' $1')}
                        </dt>
                        <dd className="font-medium text-slate-900">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <input
                      type="text"
                      value={appRemarks[app.id] ?? app.adminRemarks}
                      onChange={(e) =>
                        setAppRemarks((prev) => ({ ...prev, [app.id]: e.target.value }))
                      }
                      placeholder="Official Panchayat officer remarks..."
                      className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => handleUpdateApplication(app.id, 'Under Review')}
                        className="px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-md cursor-pointer"
                      >
                        Under Review
                      </button>
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => handleUpdateApplication(app.id, 'Approved')}
                        className="px-3 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => handleUpdateApplication(app.id, 'Rejected')}
                        className="px-3 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Complaints Management */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-display font-bold text-slate-900">
              Manage Village Complaints
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                ['All', 'Submitted', 'In Review', 'In Progress', 'Resolved', 'Closed'] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setCmpFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                    cmpFilter === st
                      ? 'bg-blue-800 text-white border-blue-800'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredComplaints.length === 0 ? (
            <div className="border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-600 bg-slate-50">
              No complaints match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredComplaints.map((cmp) => (
                <div
                  key={cmp.id}
                  className="border border-slate-200 rounded-lg bg-white p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-blue-900">
                          {cmp.referenceId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{cmp.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Ward {cmp.ward}</span>
                        <span aria-hidden="true">·</span>
                        <span>{cmp.location}</span>
                        {cmp.isDemo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-blue-800">Demo Data</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-display font-bold text-slate-900 mt-0.5">
                        {cmp.subject}
                      </h3>
                      <p className="text-xs text-slate-600">
                        Reported by {cmp.citizenName} ({cmp.citizenPhone})
                      </p>
                    </div>
                    <StatusText status={cmp.status} />
                  </div>

                  <p className="text-sm text-slate-700 bg-slate-50 p-3.5 rounded-md border border-slate-200">
                    {cmp.description}
                  </p>

                  <div className="flex flex-col md:flex-row md:items-center gap-3">
                    <input
                      type="text"
                      value={cmpRemarks[cmp.id] ?? cmp.adminRemarks}
                      onChange={(e) =>
                        setCmpRemarks((prev) => ({ ...prev, [cmp.id]: e.target.value }))
                      }
                      placeholder="Update field inspection or resolution note..."
                      className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={busyId === cmp.id}
                        onClick={() => handleUpdateComplaint(cmp.id, 'In Review')}
                        className="px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-md cursor-pointer"
                      >
                        In Review
                      </button>
                      <button
                        type="button"
                        disabled={busyId === cmp.id}
                        onClick={() => handleUpdateComplaint(cmp.id, 'In Progress')}
                        className="px-3 py-2 text-xs font-semibold text-blue-900 bg-blue-50 border border-blue-200 hover:bg-blue-100 rounded-md cursor-pointer"
                      >
                        In Progress
                      </button>
                      <button
                        type="button"
                        disabled={busyId === cmp.id}
                        onClick={() => handleUpdateComplaint(cmp.id, 'Resolved')}
                        className="px-3 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Notices & Announcements */}
      {activeTab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 border border-slate-200 rounded-lg bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Plus className="w-4 h-4 text-blue-800" aria-hidden="true" />
              <h2 className="text-lg font-display font-bold text-slate-900">
                Publish New Announcement
              </h2>
            </div>

            <form onSubmit={handlePublishNotice} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder="e.g., Special Gram Sabha on Water Conservation"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={noticeCategory}
                    onChange={(e) => setNoticeCategory(e.target.value as NoticeCategory)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-700"
                  >
                    <option value="Public Notice">Public Notice</option>
                    <option value="Gram Sabha">Gram Sabha</option>
                    <option value="Development Update">Development Update</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={noticeDate}
                    onChange={(e) => setNoticeDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time (Optional)
                  </label>
                  <input
                    type="text"
                    value={noticeTime}
                    onChange={(e) => setNoticeTime(e.target.value)}
                    placeholder="10:30 AM"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Venue (Optional)
                  </label>
                  <input
                    type="text"
                    value={noticeVenue}
                    onChange={(e) => setNoticeVenue(e.target.value)}
                    placeholder="Panchayat Bhavan"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Summary Details *
                </label>
                <textarea
                  rows={3}
                  required
                  value={noticeSummary}
                  onChange={(e) => setNoticeSummary(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noticeImportant}
                  onChange={(e) => setNoticeImportant(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Mark as Priority Announcement</span>
              </label>

              <button
                type="submit"
                disabled={busyId === 'new-notice'}
                className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-md transition-colors cursor-pointer"
              >
                {busyId === 'new-notice' ? 'Publishing...' : 'Publish Announcement'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-lg font-display font-bold text-slate-900">
              Active Village Announcements
            </h2>
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 bg-white">
              {data?.notices.map((notice) => (
                <div key={notice.id} className="p-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">{notice.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-blue-800">{notice.category}</span>
                    </div>
                    <h3 className="text-sm font-display font-bold text-slate-900">
                      {notice.title}
                    </h3>
                    <p className="text-xs text-slate-600">{notice.summary}</p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === notice.id}
                    onClick={() => handleDeleteNotice(notice.id)}
                    aria-label={`Delete notice ${notice.title}`}
                    className="p-2 text-slate-400 hover:text-red-700 rounded-md cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Registered Citizens Directory */}
      {activeTab === 'citizens' && (
        <div className="space-y-4">
          <h2 className="text-xl font-display font-bold text-slate-900">
            Registered Citizens Directory
          </h2>
          {data?.citizens.length === 0 ? (
            <div className="border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-600 bg-slate-50">
              No citizens have registered yet.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">Ward</th>
                    <th className="py-3 px-4">Mobile</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Address</th>
                    <th className="py-3 px-4">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data?.citizens.map((cit) => (
                    <tr key={cit.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                        {cit.fullName}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-blue-900 whitespace-nowrap">
                        Ward {cit.ward}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs tabular-nums whitespace-nowrap">
                        {cit.phone}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {cit.email}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 min-w-[200px]">
                        {cit.address}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {cit.createdAt.slice(0, 10)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
