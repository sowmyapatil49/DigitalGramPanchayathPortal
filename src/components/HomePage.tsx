import { ArrowRight, Building2, FileText, Megaphone, MessageSquareWarning, Search, ShieldCheck } from 'lucide-react';
import type { CertificateType, PortalPage, PublicOverviewResponse } from '../types';

interface HomePageProps {
  overview: PublicOverviewResponse;
  onNavigate: (page: PortalPage) => void;
  onSelectService: (service: CertificateType) => void;
}

const SERVICE_SHORTCUTS: Array<{
  type: CertificateType;
  summary: string;
  turnaround: string;
}> = [
  {
    type: 'Birth Certificate',
    summary: 'Register village births and download verified Panchayat birth records.',
    turnaround: '5 working days',
  },
  {
    type: 'Death Certificate',
    summary: 'Official registration and certified copy for legal and pension claims.',
    turnaround: '5 working days',
  },
  {
    type: 'Income Certificate',
    summary: 'Annual household income verification for scholarships and welfare schemes.',
    turnaround: '7 working days',
  },
  {
    type: 'Caste Certificate',
    summary: 'Ward-verified social category certification for education and employment.',
    turnaround: '7 working days',
  },
  {
    type: 'Residence Certificate',
    summary: 'Domicile and local residence proof for Sundarpur Gram Panchayat.',
    turnaround: '4 working days',
  },
];

export function HomePage({ overview, onNavigate, onSelectService }: HomePageProps) {
  const { village, stats, notices } = overview;

  return (
    <div className="space-y-14 pb-16">
      {/* Institutional Hero Split */}
      <section className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-medium text-emerald-800 tracking-wide">
                  {village.block} · {village.district} · {village.state}
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-bold tracking-tight text-slate-900 leading-[1.15] balance-text">
                  Transparent digital civic services for Sundarpur village.
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  Apply online for official Panchayat certificates, track application progress, report local infrastructure issues, and stay informed on Gram Sabha meetings and government welfare schemes.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Apply for Certificate</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('complaints')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-blue-900 bg-white border border-slate-300 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Report a Complaint</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-64 sm:h-80 lg:h-full min-h-[280px] rounded-lg overflow-hidden border border-slate-200 bg-gradient-to-br from-blue-50 to-emerald-50 relative">
                <img
                  src="/src/assets/images/hero_panchayat_bhavan_1796740326782.jpg"
                  alt="Sundarpur Gram Panchayat Bhavan civic office and garden courtyard"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent p-4 sm:p-5">
                  <p className="text-xs font-medium text-emerald-200">
                    Gram Panchayat Bhavan · Ward 1
                  </p>
                  <p className="text-sm font-semibold text-white">
                    Solar-powered e-Seva & Citizen Facilitation Centre
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Operational Utility Strip */}
          <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-slate-600">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span>
                <strong className="font-semibold text-slate-900">Office Hours:</strong> {village.officeHours}
              </span>
              <span>
                <strong className="font-semibold text-slate-900">Next Gram Sabha:</strong> {village.nextGramSabhaDate}
              </span>
              <span>
                <strong className="font-semibold text-slate-900">Toll-Free Helpline:</strong>{' '}
                <span className="font-mono tabular-nums">{village.helplineNumber}</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-1.5 font-semibold text-blue-800 hover:text-blue-900 whitespace-nowrap cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Track Application ID</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column Civic Statistics Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-lg bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Village Population</p>
            <p className="mt-2 text-2xl sm:text-3xl font-display font-bold text-slate-900 tabular-nums">
              {village.totalPopulation.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-xs text-slate-600 tabular-nums">
              {village.totalHouseholds.toLocaleString('en-IN')} households across 8 wards
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Registered Citizens</p>
            <p className="mt-2 text-2xl sm:text-3xl font-display font-bold text-blue-900 tabular-nums">
              {stats.registeredCitizens}
            </p>
            <p className="mt-1 text-xs text-slate-600">Verified online portal accounts</p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Certificates Processed</p>
            <p className="mt-2 text-2xl sm:text-3xl font-display font-bold text-emerald-800 tabular-nums">
              {stats.issuedCertificates} / {stats.totalApplications}
            </p>
            <p className="mt-1 text-xs text-slate-600">Approved vs total submitted</p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-slate-500">Complaints Resolved</p>
            <p className="mt-2 text-2xl sm:text-3xl font-display font-bold text-slate-900 tabular-nums">
              {stats.resolvedComplaints} / {stats.totalComplaints}
            </p>
            <p className="mt-1 text-xs text-slate-600">Village grievance redressal</p>
          </div>
        </div>
      </section>

      {/* Quick Access to Online Certificate Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900">
              Online Certificate Services
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Submit applications digitally and monitor verification status without visiting the Panchayat office.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('services')}
            className="text-sm font-semibold text-blue-800 hover:text-blue-900 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>All services & tracker</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SERVICE_SHORTCUTS.map((service) => (
            <button
              key={service.type}
              type="button"
              onClick={() => {
                onSelectService(service.type);
                onNavigate('services');
              }}
              className="text-left p-5 rounded-lg border border-slate-200 bg-white hover:border-blue-400 hover:bg-slate-50/60 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <FileText className="w-5 h-5 text-blue-800 shrink-0" aria-hidden="true" />
                  <span className="text-xs text-slate-500 tabular-nums">
                    Est. {service.turnaround}
                  </span>
                </div>
                <h3 className="text-base font-display font-semibold text-slate-900 group-hover:text-blue-900">
                  {service.type}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{service.summary}</p>
              </div>
              <span className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1">
                <span>Apply online</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          ))}

          {/* Direct Complaint Redressal Card */}
          <button
            type="button"
            onClick={() => onNavigate('complaints')}
            className="text-left p-5 rounded-lg border border-emerald-200 bg-emerald-50/40 hover:border-emerald-400 transition-colors flex flex-col justify-between gap-4 cursor-pointer group"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <MessageSquareWarning className="w-5 h-5 text-emerald-800 shrink-0" aria-hidden="true" />
                <span className="text-xs text-emerald-800 font-medium">Wards 1–8</span>
              </div>
              <h3 className="text-base font-display font-semibold text-slate-900">
                Village Grievance & Complaints
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Report drinking water leaks, road repairs, streetlight faults, or sanitation issues directly to Ward supervisors.
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-800 inline-flex items-center gap-1">
              <span>Submit complaint</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Announcements & Village Development Highlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Latest Notices */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-display font-bold text-slate-900">
                  Announcements & Public Notices
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Official circulars, Gram Sabha meeting notices, and rural works schedules.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('notices')}
                className="text-sm font-semibold text-blue-800 hover:text-blue-900 inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View all</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 bg-white">
              {notices.slice(0, 4).map((notice) => (
                <div key={notice.id} className="p-5 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">{notice.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-blue-800">{notice.category}</span>
                    {notice.isImportant && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-emerald-800">Important Notice</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-base font-display font-semibold text-slate-900">
                    {notice.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{notice.summary}</p>
                  {notice.venue && (
                    <p className="text-xs text-slate-500 pt-1">
                      Venue: {notice.venue} {notice.meetingTime ? `· ${notice.meetingTime}` : ''}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Village Development & Schemes Card */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-900">
                Village Profile & Welfare
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Explore demographics, Panchayat officials, and active government schemes.
              </p>
            </div>

            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
              <div className="h-52 bg-slate-100 overflow-hidden">
                <img
                  src="/src/assets/images/village_solar_water_1796740327487.jpg"
                  alt="Clean village road with solar street lights and community water tank in Sundarpur"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 space-y-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-emerald-800">
                    Infrastructure & Rural Welfare
                  </p>
                  <h3 className="text-lg font-display font-semibold text-slate-900">
                    {stats.activeSchemes} Active Government Schemes
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Check eligibility criteria, required documents, and application procedures for PMAY-G, Jal Jeevan Mission, MGNREGA, PM-KISAN, and Ayushman Bharat.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('village')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors cursor-pointer"
                  >
                    <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Village Info</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('village')}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-900 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View Schemes</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-5 bg-slate-50 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Megaphone className="w-4 h-4 text-blue-800" aria-hidden="true" />
                <span>Panchayat Helpdesk</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Need assistance filling out certificate forms? Visit the e-Seva Kendra at Panchayat Bhavan ({village.officeHours}) or call{' '}
                <span className="font-mono tabular-nums font-medium text-slate-900">
                  {village.helplineNumber}
                </span>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
