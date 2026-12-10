import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { api } from '../api';
import type { SafeCitizen } from '../types';

interface AuthPageProps {
  initialMode?: 'login' | 'register' | 'admin';
  onCitizenAuthenticated: (token: string, citizen: SafeCitizen) => void;
  onAdminAuthenticated: (token: string) => void;
}

type AuthMode = 'login' | 'register' | 'admin';

export function AuthPage({
  initialMode = 'login',
  onCitizenAuthenticated,
  onAdminAuthenticated,
}: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode]);

  // Citizen login state
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Citizen registration state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [ward, setWard] = useState(1);
  const [address, setAddress] = useState('');
  const [aadhaarLast4, setAadhaarLast4] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');

  // Admin auth state
  const [adminStatus, setAdminStatus] = useState<'loading' | 'env' | 'claimed' | 'setup'>('loading');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');

  useEffect(() => {
    if (mode !== 'admin') return;
    let active = true;
    setAdminStatus('loading');
    api
      .getAdminStatus()
      .then((res) => {
        if (active) setAdminStatus(res.mode);
      })
      .catch(() => {
        if (active) setAdminStatus('claimed');
      });
    return () => {
      active = false;
    };
  }, [mode]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
  };

  const handleCitizenLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.loginCitizen(identifier.trim(), loginPassword);
      onCitizenAuthenticated(res.token, res.citizen);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleCitizenRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (regPassword !== regConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.registerCitizen({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        ward,
        address: address.trim(),
        aadhaarLast4: aadhaarLast4.trim() || undefined,
        password: regPassword,
      });
      onCitizenAuthenticated(res.token, res.citizen);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminSetup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (adminPassword.length < 8) {
      setError('Administrator password must be at least 8 characters.');
      return;
    }
    if (adminPassword !== adminConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const { token } = await api.setupAdminPassword(adminPassword);
      onAdminAuthenticated(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin setup failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { token } = await api.loginAdmin(adminPassword);
      onAdminAuthenticated(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid administrator credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-5 space-y-4">
          <div>
            <p className="text-xs font-medium text-emerald-800">
              {mode === 'admin'
                ? 'Separate Administrator Access · Sundarpur Gram Panchayat'
                : 'Sundarpur Digital Governance Access'}
            </p>
            <h1 className="text-2xl font-display font-bold text-slate-900 mt-0.5">
              {mode === 'admin'
                ? 'Gram Panchayat Admin Login'
                : 'Citizen & Panchayat Portal Login'}
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/70 rounded-lg w-fit">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-blue-900 font-semibold shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Citizen Login
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-blue-900 font-semibold shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              New Citizen Registration
            </button>
            <button
              type="button"
              onClick={() => switchMode('admin')}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'admin'
                  ? 'bg-white text-blue-900 font-semibold shadow-sm'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              Panchayat Admin
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {error && (
            <div className="mb-5 p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleCitizenLogin} className="space-y-4 max-w-md">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <KeyRound className="w-4 h-4 text-blue-800" aria-hidden="true" />
                <span>Sign in with your registered Email or Mobile Number</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address or 10-Digit Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@example.com or 9876543210"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="text-xs font-semibold text-emerald-800 hover:underline cursor-pointer"
                >
                  New villager? Create a Citizen Account
                </button>
              </div>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleCitizenRegister} className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <UserPlus className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>Create New Citizen Portal Account</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Ramesh Sharma"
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
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="citizen@example.com"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ward Number *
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
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    House / Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House No., Street / Landmark, Sundarpur"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Aadhaar Last 4 Digits (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    pattern="\d{4}"
                    value={aadhaarLast4}
                    onChange={(e) => setAadhaarLast4(e.target.value)}
                    placeholder="e.g., 4821"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div className="hidden sm:block" />
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password (min 6 characters) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                >
                  {loading ? 'Creating Account...' : 'Register Citizen Account'}
                </button>
              </div>
            </form>
          )}

          {mode === 'admin' && (
            <div className="max-w-md space-y-4">
              {adminStatus === 'loading' ? (
                <p className="text-sm text-slate-600">Checking administrator configuration...</p>
              ) : adminStatus === 'setup' ? (
                <form onSubmit={handleAdminSetup} className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    <span>First-Run Panchayat Admin Password Setup</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    No administrator password has been configured yet. Set a strong administrator password below to claim the Panchayat Admin Console. Once claimed, this setup screen locks automatically.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Choose Admin Password (min 8 characters) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Confirm Admin Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={adminConfirmPassword}
                      onChange={(e) => setAdminConfirmPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                  >
                    {loading ? 'Saving...' : 'Claim Admin Access'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <ShieldCheck className="w-4 h-4 text-blue-800" aria-hidden="true" />
                    <span>Panchayat Officer / Admin Sign In</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Enter your Panchayat Administrator password to review certificate applications, manage complaints, and publish notices.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Administrator Password *
                    </label>
                    <input
                      type="password"
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                  >
                    {loading ? 'Verifying...' : 'Sign In to Admin Console'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
