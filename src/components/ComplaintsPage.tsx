import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Info, MessageSquareWarning, Search } from 'lucide-react';
import { api } from '../api';
import type {
  ComplaintCategory,
  ComplaintRecord,
  DemoReferenceHint,
  PublicOverviewResponse,
  SafeCitizen,
  TrackResult,
} from '../types';
import { StatusText } from './StatusText';

interface ComplaintsPageProps {
  citizen: SafeCitizen | null;
  citizenToken: string | null;
  complaints: ComplaintRecord[];
  recentPublicResolutions: PublicOverviewResponse['recentPublicResolutions'];
  demoReferences: DemoReferenceHint[];
  onComplaintSubmitted: (complaint: ComplaintRecord) => void;
}

const CATEGORIES: ComplaintCategory[] = [
  'Water',
  'Roads',
  'Electricity',
  'Sanitation',
  'Other',
];

export function ComplaintsPage({
  citizen,
  citizenToken,
  complaints,
  recentPublicResolutions,
  demoReferences,
  onComplaintSubmitted,
}: ComplaintsPageProps) {
  const [citizenName, setCitizenName] = useState(citizen?.fullName ?? '');
  const [citizenPhone, setCitizenPhone] = useState(citizen?.phone ?? '');
  const [category, setCategory] = useState<ComplaintCategory>('Water');
  const [ward, setWard] = useState<number>(citizen?.ward ?? 1);
  const [location, setLocation] = useState(citizen?.address ?? '');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successComplaint, setSuccessComplaint] = useState<ComplaintRecord | null>(null);
  const [sessionComplaints, setSessionComplaints] = useState<ComplaintRecord[]>([]);

  // Complaint status tracker state
  const [trackRefId, setTrackRefId] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackResult, setTrackResult] = useState<TrackResult | null>(null);

  useEffect(() => {
    if (citizen) {
      setCitizenName(citizen.fullName);
      setCitizenPhone(citizen.phone);
      setWard(citizen.ward);
      setLocation(citizen.address);
    }
  }, [citizen]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessComplaint(null);
    setSubmitting(true);

    try {
      const { complaint } = await api.submitPublicComplaint(
        {
          citizenName: citizenName.trim(),
          citizenPhone: citizenPhone.trim(),
          category,
          ward,
          location: location.trim(),
          subject: subject.trim(),
          description: description.trim(),
        },
        citizenToken
      );
      onComplaintSubmitted(complaint);
      setSessionComplaints((prev) => [complaint, ...prev]);
      setSubject('');
      setDescription('');
      setSuccessComplaint(complaint);
      setTrackRefId(complaint.referenceId);
      setTrackPhone(complaint.citizenPhone);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const runStatusCheck = async (refId: string, phoneNum: string) => {
    setTrackError(null);
    setTrackResult(null);
    setTrackLoading(true);
    try {
      const result = await api.trackReference(refId.trim(), phoneNum.trim());
      setTrackResult(result);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Unable to find complaint record.');
    } finally {
      setTrackLoading(false);
    }
  };

  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    await runStatusCheck(trackRefId, trackPhone);
  };

  const visibleComplaints = citizen ? complaints : sessionComplaints;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="border-b border-slate-200 pb-6 space-y-1.5">
        <p className="text-xs font-medium text-emerald-800">
          Public Grievance Redressal · Sundarpur Wards 1–8
        </p>
        <h1 className="text-3xl font-display font-bold text-slate-900">
          Complaint & Grievance Management
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Submit village complaints regarding water, roads, electricity, sanitation, or other civic issues and check status using your Complaint Reference Number.
        </p>
      </div>

      {/* Demo Data Notice */}
      <div className="border border-blue-200 bg-blue-50/60 rounded-lg p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
        <Info className="w-4 h-4 text-blue-800 mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-blue-950">Demo Data Notice:</strong> This portal uses sample demonstration data. Complaints submitted here generate a demo reference number for project testing and are not transmitted to an actual government department.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Complaint Submission Form */}
        <div className="lg:col-span-7 border border-slate-200 rounded-lg bg-white p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <MessageSquareWarning className="w-5 h-5 text-blue-800" aria-hidden="true" />
              <h2 className="text-lg font-display font-bold text-slate-900">
                Submit a Village Complaint
              </h2>
            </div>
            <span className="text-xs text-slate-500">Generates Reference ID</span>
          </div>

          {error && (
            <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          {successComplaint && (
            <div className="p-4 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-950 space-y-1">
              <div className="flex items-center gap-2 font-semibold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>Complaint Registered Successfully (Demo Record)</span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-900">
                Complaint Reference Number:{' '}
                <span className="font-mono font-bold text-blue-900">
                  {successComplaint.referenceId}
                </span>
                . Use this Reference Number and your mobile number in the Check Complaint Status box to track updates.
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Citizen Name *
                </label>
                <input
                  type="text"
                  required
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  10-Digit Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  pattern="\d{10}"
                  value={citizenPhone}
                  onChange={(e) => setCitizenPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Complaint Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-700"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Affected Ward *
                </label>
                <select
                  value={ward}
                  onChange={(e) => setWard(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-700"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((w) => (
                    <option key={w} value={w}>
                      Ward {w}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Village Address / Landmark *
              </label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Near Dairy Cooperative Gate, Ward 6, Sundarpur"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Complaint Subject (Optional)
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Broken drinking water valve leaking on main road"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Complaint Description *
              </label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue, when it started, and how it affects residents..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Complaint...' : 'Submit Complaint'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Check Complaint Status + Recent Resolved Demo Works */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-slate-200 rounded-lg bg-slate-50 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Search className="w-5 h-5 text-blue-800" aria-hidden="true" />
              <h2 className="text-lg font-display font-bold text-slate-900">
                Check Complaint Status
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter your Complaint Reference Number and 10-digit mobile number to view current status.
            </p>

            <form onSubmit={handleTrack} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Complaint Reference Number
                </label>
                <input
                  type="text"
                  required
                  value={trackRefId}
                  onChange={(e) => setTrackRefId(e.target.value)}
                  placeholder="CMP-2026-2001"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={trackPhone}
                  onChange={(e) => setTrackPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>
              <button
                type="submit"
                disabled={trackLoading}
                className="w-full px-4 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {trackLoading ? 'Checking...' : 'Check Complaint Status'}
              </button>
            </form>

            {trackError && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
                {trackError}
              </div>
            )}

            {trackResult && (
              <div className="p-4 rounded-md bg-white border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-semibold text-blue-900">
                    {trackResult.referenceId}
                  </span>
                  <StatusText status={trackResult.status} />
                </div>
                <p className="text-sm font-semibold text-slate-900">{trackResult.title}</p>
                <p className="text-xs text-slate-600">
                  Citizen: {trackResult.applicantName} · Ward {trackResult.ward}
                </p>
                <p className="text-xs text-slate-700 pt-1 border-t border-slate-100">
                  <span className="font-semibold">Remarks:</span> {trackResult.adminRemarks}
                </p>
              </div>
            )}

            {demoReferences.length > 0 && (
              <div className="pt-3 border-t border-slate-200 space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Sample Demo Complaints (Click to Check)
                </p>
                <div className="space-y-1.5">
                  {demoReferences.map((ref) => (
                    <button
                      key={ref.referenceId}
                      type="button"
                      onClick={() => {
                        setTrackRefId(ref.referenceId);
                        setTrackPhone(ref.phone);
                        runStatusCheck(ref.referenceId, ref.phone);
                      }}
                      className="w-full text-left px-3 py-2 rounded-md bg-white border border-slate-200 hover:border-blue-400 text-xs transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-blue-900">
                          {ref.referenceId}
                        </span>
                        <span className="text-slate-500">{ref.status}</span>
                      </div>
                      <div className="text-slate-600">
                        {ref.label} · Mobile <span className="font-mono">{ref.phone}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border border-slate-200 rounded-lg bg-white p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-slate-900">
              Recent Resolved Works (Demo Data)
            </h2>
            {recentPublicResolutions.length === 0 ? (
              <p className="text-xs text-slate-600">
                No resolved complaint records published yet.
              </p>
            ) : (
              <div className="space-y-3">
                {recentPublicResolutions.map((item) => (
                  <div
                    key={item.referenceId}
                    className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-semibold text-blue-900">
                        {item.referenceId}
                      </span>
                      <StatusText status={item.status} />
                    </div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.category} · Ward {item.ward}
                    </p>
                    <p className="text-xs text-slate-600">{item.location}</p>
                    <p className="text-xs text-slate-700 pt-1 border-t border-slate-200">
                      {item.adminRemarks}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Citizen's Personal or Session Complaints */}
      {visibleComplaints.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-display font-bold text-slate-900">
            {citizen ? 'My Submitted Complaints' : 'Recently Submitted Complaints (This Session)'}
          </h2>
          <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Reference ID</th>
                  <th className="py-3 px-4">Category & Ward</th>
                  <th className="py-3 px-4">Subject & Location</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Action Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visibleComplaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-900 whitespace-nowrap">
                      {c.referenceId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{c.category}</div>
                      <div className="text-xs text-slate-500">Ward {c.ward}</div>
                    </td>
                    <td className="py-3 px-4 min-w-[220px]">
                      <div className="font-medium text-slate-900">{c.subject}</div>
                      <div className="text-xs text-slate-500">{c.location}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusText status={c.status} />
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 min-w-[220px]">
                      {c.adminRemarks}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
