import { useState, type FormEvent } from 'react';
import { CheckCircle2, LogOut, User } from 'lucide-react';
import { api } from '../api';
import type {
  CertificateApplication,
  ComplaintRecord,
  PortalPage,
  SafeCitizen,
} from '../types';
import { StatusText } from './StatusText';

interface CitizenProfilePageProps {
  citizen: SafeCitizen;
  citizenToken: string;
  applications: CertificateApplication[];
  complaints: ComplaintRecord[];
  onProfileUpdated: (citizen: SafeCitizen) => void;
  onLogout: () => void;
  onNavigate: (page: PortalPage) => void;
}

export function CitizenProfilePage({
  citizen,
  citizenToken,
  applications,
  complaints,
  onProfileUpdated,
  onLogout,
  onNavigate,
}: CitizenProfilePageProps) {
  const [fullName, setFullName] = useState(citizen.fullName);
  const [phone, setPhone] = useState(citizen.phone);
  const [ward, setWard] = useState(citizen.ward);
  const [address, setAddress] = useState(citizen.address);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);
    setSaving(true);
    try {
      const res = await api.updateCitizenProfile(citizenToken, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        ward,
        address: address.trim(),
      });
      onProfileUpdated(res.citizen);
      setSavedMsg('Your citizen profile has been updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-emerald-800">
            Citizen Portal Account · Ward {citizen.ward}
          </p>
          <h1 className="text-3xl font-display font-bold text-slate-900">
            {citizen.fullName}
          </h1>
          <p className="text-sm text-slate-600">
            {citizen.email} · <span className="font-mono tabular-nums">{citizen.phone}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Quick Citizen Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 border border-slate-200 rounded-lg bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <p className="text-xs text-slate-500">Certificate Applications</p>
          <p className="mt-1 text-2xl font-display font-bold text-blue-900 tabular-nums">
            {applications.length}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="mt-2 text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
          >
            Apply for new certificate
          </button>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Submitted Complaints</p>
          <p className="mt-1 text-2xl font-display font-bold text-slate-900 tabular-nums">
            {complaints.length}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('complaints')}
            className="mt-2 text-xs font-semibold text-blue-800 hover:underline cursor-pointer"
          >
            Report village issue
          </button>
        </div>
        <div className="p-5">
          <p className="text-xs text-slate-500">Account Registered On</p>
          <p className="mt-1 text-2xl font-display font-bold text-emerald-800 font-mono tabular-nums">
            {citizen.createdAt.slice(0, 10)}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {citizen.aadhaarLast4 ? `Aadhaar ending ****${citizen.aadhaarLast4}` : 'Ward-verified citizen'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Editable Personal Info */}
        <div className="lg:col-span-5 border border-slate-200 rounded-lg bg-white p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="w-4 h-4 text-blue-800" aria-hidden="true" />
            <h2 className="text-lg font-display font-bold text-slate-900">
              Personal Information
            </h2>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
              {error}
            </div>
          )}
          {savedMsg && (
            <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span>{savedMsg}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                pattern="\d{10}"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ward Number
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                House / Street Address
              </label>
              <textarea
                rows={3}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
            >
              {saving ? 'Saving Changes...' : 'Update Profile'}
            </button>
          </form>
        </div>

        {/* Activity Summary */}
        <div className="lg:col-span-7 space-y-6">
          <div className="border border-slate-200 rounded-lg bg-white p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-slate-900">
              Recent Certificate Activity
            </h2>
            {applications.length === 0 ? (
              <p className="text-sm text-slate-600">No certificate applications submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {applications.slice(0, 5).map((app) => (
                  <div key={app.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {app.certificateType}
                      </p>
                      <p className="text-xs font-mono text-slate-500">
                        {app.referenceId} · {app.submittedAt.slice(0, 10)}
                      </p>
                    </div>
                    <StatusText status={app.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-slate-200 rounded-lg bg-white p-6 space-y-4">
            <h2 className="text-lg font-display font-bold text-slate-900">
              Recent Complaints Activity
            </h2>
            {complaints.length === 0 ? (
              <p className="text-sm text-slate-600">No complaints submitted yet.</p>
            ) : (
              <div className="divide-y divide-slate-200">
                {complaints.slice(0, 5).map((cmp) => (
                  <div key={cmp.id} className="py-3 flex items-center justify-between gap-4">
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
    </div>
  );
}
