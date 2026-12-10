import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, CheckCircle2, FileText, Info, Search } from 'lucide-react';
import { api } from '../api';
import type {
  CertificateApplication,
  CertificateType,
  DemoReferenceHint,
  SafeCitizen,
  TrackResult,
} from '../types';
import { StatusText } from './StatusText';

interface ServicesPageProps {
  citizen: SafeCitizen | null;
  citizenToken: string | null;
  selectedService: CertificateType;
  onSelectService: (type: CertificateType) => void;
  applications: CertificateApplication[];
  demoReferences: DemoReferenceHint[];
  onApplicationSubmitted: (app: CertificateApplication) => void;
}

const CERTIFICATE_CARDS: Array<{
  type: CertificateType;
  description: string;
  requirements: string;
}> = [
  {
    type: 'Birth Certificate',
    description: 'Register a newborn birth and request a village birth certificate record.',
    requirements: 'Child name, birth date, gender, birthplace, and parents’ names.',
  },
  {
    type: 'Death Certificate',
    description: 'Submit a village death registration request for family and pension documentation.',
    requirements: 'Deceased name, date of death, age, place, and applicant relationship.',
  },
  {
    type: 'Income Certificate',
    description: 'Apply for annual household income verification for scholarships and schemes.',
    requirements: 'Family head name, occupation, annual income, and purpose.',
  },
  {
    type: 'Caste Certificate',
    description: 'Request social category verification for education and welfare applications.',
    requirements: 'Applicant name, parent name, category, and sub-caste/community.',
  },
  {
    type: 'Residence Certificate',
    description: 'Obtain local domicile and village residence confirmation for Sundarpur.',
    requirements: 'Duration of stay, ration/voter ID reference, and purpose.',
  },
];

export function ServicesPage({
  citizen,
  citizenToken,
  selectedService,
  onSelectService,
  applications,
  demoReferences,
  onApplicationSubmitted,
}: ServicesPageProps) {
  const formRef = useRef<HTMLDivElement | null>(null);

  const [applicantName, setApplicantName] = useState(citizen?.fullName ?? '');
  const [applicantPhone, setApplicantPhone] = useState(citizen?.phone ?? '');
  const [applicantAddress, setApplicantAddress] = useState(citizen?.address ?? '');
  const [ward, setWard] = useState<number>(citizen?.ward ?? 1);
  const [fields, setFields] = useState<Record<string, string>>({});

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    referenceId: string;
    certificateType: CertificateType;
    applicantName: string;
  } | null>(null);
  const [recentSessionApps, setRecentSessionApps] = useState<CertificateApplication[]>([]);

  // Reference Tracker state
  const [trackRefId, setTrackRefId] = useState('');
  const [trackPhone, setTrackPhone] = useState('');
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackResult, setTrackResult] = useState<TrackResult | null>(null);

  useEffect(() => {
    if (citizen) {
      setApplicantName(citizen.fullName);
      setApplicantPhone(citizen.phone);
      setApplicantAddress(citizen.address);
      setWard(citizen.ward);
    }
  }, [citizen]);

  const handleApplyNow = (type: CertificateType) => {
    onSelectService(type);
    setFields({});
    setError(null);
    setSuccessInfo(null);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const updateField = (key: string, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessInfo(null);
    setSubmitting(true);

    try {
      const { application } = await api.submitPublicApplication(
        {
          certificateType: selectedService,
          applicantName: applicantName.trim(),
          applicantPhone: applicantPhone.trim(),
          applicantAddress: applicantAddress.trim(),
          ward,
          details: fields,
        },
        citizenToken
      );
      onApplicationSubmitted(application);
      setRecentSessionApps((prev) => [application, ...prev]);
      setFields({});
      setSuccessInfo({
        referenceId: application.referenceId,
        certificateType: application.certificateType,
        applicantName: application.applicantName,
      });
      setTrackRefId(application.referenceId);
      setTrackPhone(application.applicantPhone);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  const runTrackLookup = async (refId: string, phoneNum: string) => {
    setTrackError(null);
    setTrackResult(null);
    setTrackLoading(true);
    try {
      const result = await api.trackReference(refId.trim(), phoneNum.trim());
      setTrackResult(result);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Unable to find matching record.');
    } finally {
      setTrackLoading(false);
    }
  };

  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    await runTrackLookup(trackRefId, trackPhone);
  };

  const visibleApplications = citizen ? applications : recentSessionApps;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-emerald-800">
            Online Civic Certificates · Sundarpur Demo Portal
          </p>
          <h1 className="text-3xl font-display font-bold text-slate-900">
            Online Certificate Services
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Choose a certificate service below and click Apply Now to fill out the application form and generate a tracking reference number.
          </p>
        </div>
        {citizen && (
          <div className="text-xs text-slate-600">
            Signed in as <span className="font-semibold text-slate-900">{citizen.fullName}</span> · Ward{' '}
            <span className="tabular-nums">{citizen.ward}</span>
          </div>
        )}
      </div>

      {/* Clear Demo Disclaimer */}
      <div className="border border-blue-200 bg-blue-50/60 rounded-lg p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
        <Info className="w-4 h-4 text-blue-800 mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-blue-950">Demo Data Notice:</strong> This portal is a community project demonstration. Submitted certificate applications are stored in local demo storage for review in the Admin Dashboard and are not sent to an actual government department.
        </p>
      </div>

      {/* 5 Certificate Services Grid with Apply Now buttons */}
      <section className="space-y-4">
        <h2 className="text-xl font-display font-bold text-slate-900">
          Available Certificate Services
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CERTIFICATE_CARDS.map((card) => {
            const isSelected = selectedService === card.type;
            return (
              <div
                key={card.type}
                className={`p-5 rounded-lg border bg-white flex flex-col justify-between gap-4 transition-colors ${
                  isSelected ? 'border-blue-700 bg-blue-50/20' : 'border-slate-200'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <FileText className="w-5 h-5 text-blue-800 shrink-0" aria-hidden="true" />
                    <span className="text-xs text-slate-500">
                      {isSelected ? 'Selected' : 'Certificate Service'}
                    </span>
                  </div>
                  <h3 className="text-base font-display font-bold text-slate-900">
                    {card.type}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{card.description}</p>
                  <p className="text-xs text-slate-500">
                    <strong className="font-semibold text-slate-700">Required:</strong>{' '}
                    {card.requirements}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyNow(card.type)}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                      : 'bg-blue-800 text-white hover:bg-blue-900'
                  }`}
                >
                  <span>Apply Now</span>
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Split: Certificate Application Form + Status Tracker */}
      <div ref={formRef} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
        <div className="lg:col-span-8 border border-slate-200 rounded-lg bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-blue-800" aria-hidden="true" />
              <h2 className="text-lg font-display font-bold text-slate-900">
                {selectedService} Application Form
              </h2>
            </div>
            <span className="text-xs text-slate-500">Demo Application Entry</span>
          </div>

          {error && (
            <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
              {error}
            </div>
          )}

          {successInfo && (
            <div className="p-4 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-950 space-y-1">
              <div className="flex items-center gap-2 font-semibold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>Application Submitted Successfully (Demo Record)</span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-900">
                Your <strong>{successInfo.certificateType}</strong> request for{' '}
                <strong>{successInfo.applicantName}</strong> has been recorded with Reference Number{' '}
                <span className="font-mono font-bold text-blue-900">{successInfo.referenceId}</span>. Use this Reference Number and your mobile number to check status. (Demonstration portal only — not transmitted to a government office.)
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Citizen Personal Details */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Citizen Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Citizen Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Enter citizen full name"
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
                    value={applicantPhone}
                    onChange={(e) => setApplicantPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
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
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Village / Residential Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={applicantAddress}
                    onChange={(e) => setApplicantAddress(e.target.value)}
                    placeholder="House No., Street / Locality, Sundarpur"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                  />
                </div>
              </div>
            </div>

            {/* Certificate-Specific Details */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {selectedService} Required Details
              </h3>

              {selectedService === 'Birth Certificate' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Child Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.childName || ''}
                      onChange={(e) => updateField('childName', e.target.value)}
                      placeholder="e.g., Aarav Kumar"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Date of Birth *
                    </label>
                    <input
                      type="date"
                      required
                      value={fields.dateOfBirth || ''}
                      onChange={(e) => updateField('dateOfBirth', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Gender *
                    </label>
                    <select
                      required
                      value={fields.gender || ''}
                      onChange={(e) => updateField('gender', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-700"
                    >
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Place of Birth *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.placeOfBirth || ''}
                      onChange={(e) => updateField('placeOfBirth', e.target.value)}
                      placeholder="e.g., Sundarpur PHC / Home"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Father&apos;s Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.fatherName || ''}
                      onChange={(e) => updateField('fatherName', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mother&apos;s Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.motherName || ''}
                      onChange={(e) => updateField('motherName', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>
              )}

              {selectedService === 'Death Certificate' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Deceased Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.deceasedName || ''}
                      onChange={(e) => updateField('deceasedName', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Date of Death *
                    </label>
                    <input
                      type="date"
                      required
                      value={fields.dateOfDeath || ''}
                      onChange={(e) => updateField('dateOfDeath', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Age at Death (Years) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={125}
                      required
                      value={fields.ageAtDeath || ''}
                      onChange={(e) => updateField('ageAtDeath', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Place of Death *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.placeOfDeath || ''}
                      onChange={(e) => updateField('placeOfDeath', e.target.value)}
                      placeholder="Hospital or Ward residence"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Applicant Relationship with Deceased *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.relationship || ''}
                      onChange={(e) => updateField('relationship', e.target.value)}
                      placeholder="e.g., Son / Daughter / Spouse"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>
              )}

              {selectedService === 'Income Certificate' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Head of Family Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.familyHead || ''}
                      onChange={(e) => updateField('familyHead', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Primary Occupation *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.occupation || ''}
                      onChange={(e) => updateField('occupation', e.target.value)}
                      placeholder="e.g., Agriculture / Dairy / Daily Wage"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Total Annual Family Income (₹) *
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={fields.annualIncome || ''}
                      onChange={(e) => updateField('annualIncome', e.target.value)}
                      placeholder="e.g., 95000"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Purpose of Certificate *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.purpose || ''}
                      onChange={(e) => updateField('purpose', e.target.value)}
                      placeholder="e.g., College Scholarship / Ration Card"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>
              )}

              {selectedService === 'Caste Certificate' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Beneficiary Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.beneficiaryName || ''}
                      onChange={(e) => updateField('beneficiaryName', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Father&apos;s / Mother&apos;s Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.parentName || ''}
                      onChange={(e) => updateField('parentName', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Category *
                    </label>
                    <select
                      required
                      value={fields.category || ''}
                      onChange={(e) => updateField('category', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:border-blue-700"
                    >
                      <option value="">Select category</option>
                      <option value="SC">Scheduled Caste (SC)</option>
                      <option value="ST">Scheduled Tribe (ST)</option>
                      <option value="OBC">Other Backward Class (OBC)</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Sub-Caste / Community Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.subCaste || ''}
                      onChange={(e) => updateField('subCaste', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>
              )}

              {selectedService === 'Residence Certificate' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Years of Residence in Village *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      required
                      value={fields.yearsOfStay || ''}
                      onChange={(e) => updateField('yearsOfStay', e.target.value)}
                      placeholder="e.g., 12"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Ration Card / Voter ID Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.idReference || ''}
                      onChange={(e) => updateField('idReference', e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Purpose of Residence Certificate *
                    </label>
                    <input
                      type="text"
                      required
                      value={fields.purpose || ''}
                      onChange={(e) => updateField('purpose', e.target.value)}
                      placeholder="e.g., Bank Account / Employment / Tap Connection"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Sample project form · Generates an instant demo Reference ID.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting...' : `Submit ${selectedService}`}
              </button>
            </div>
          </form>
        </div>

        {/* Public Reference ID Tracker */}
        <div className="lg:col-span-4 border border-slate-200 rounded-lg bg-slate-50 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-800" aria-hidden="true" />
            <h2 className="text-lg font-display font-bold text-slate-900">
              Track Application Status
            </h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Enter your Reference ID and 10-digit mobile number to check verification status.
          </p>

          <form onSubmit={handleTrack} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Reference ID
              </label>
              <input
                type="text"
                required
                value={trackRefId}
                onChange={(e) => setTrackRefId(e.target.value)}
                placeholder="CERT-2026-1001"
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-blue-700"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Registered Mobile Number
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
              {trackLoading ? 'Checking...' : 'Check Status'}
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
                Applicant: {trackResult.applicantName} · Ward {trackResult.ward}
              </p>
              <p className="text-xs text-slate-700 pt-1 border-t border-slate-100">
                <span className="font-semibold">Remarks:</span> {trackResult.adminRemarks}
              </p>
            </div>
          )}

          {demoReferences.length > 0 && (
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                Sample Demo Records (Click to Test)
              </p>
              <div className="space-y-1.5">
                {demoReferences.map((ref) => (
                  <button
                    key={ref.referenceId}
                    type="button"
                    onClick={() => {
                      setTrackRefId(ref.referenceId);
                      setTrackPhone(ref.phone);
                      runTrackLookup(ref.referenceId, ref.phone);
                    }}
                    className="w-full text-left px-3 py-2 rounded-md bg-white border border-slate-200 hover:border-blue-400 text-xs transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-blue-900">
                        {ref.referenceId}
                      </span>
                      <span className="text-slate-500">{ref.status}</span>
                    </div>
                    <div className="text-slate-600 truncate">
                      {ref.label} · Mobile <span className="font-mono">{ref.phone}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Citizen's Personal or Session Applications List */}
      {visibleApplications.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-display font-bold text-slate-900">
            {citizen ? 'My Submitted Certificate Applications' : 'Recently Submitted Applications (This Session)'}
          </h2>
          <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Reference ID</th>
                  <th className="py-3 px-4">Certificate & Applicant</th>
                  <th className="py-3 px-4">Submitted Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visibleApplications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-blue-900 whitespace-nowrap">
                      {app.referenceId}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{app.certificateType}</div>
                      <div className="text-xs text-slate-500">{app.applicantName}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 font-mono tabular-nums whitespace-nowrap">
                      {app.submittedAt.slice(0, 10)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusText status={app.status} />
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 min-w-[240px]">
                      {app.adminRemarks}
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
