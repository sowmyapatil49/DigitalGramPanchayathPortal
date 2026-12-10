import { useState } from 'react';
import { Building2, CheckCircle2, Info, Phone, Users } from 'lucide-react';
import type { GovernmentScheme, VillageInfo } from '../types';
import { StatusText } from './StatusText';

interface VillageAndSchemesPageProps {
  village: VillageInfo;
  schemes: GovernmentScheme[];
}

type SectionTab = 'overview' | 'demographics' | 'members' | 'facilities' | 'schemes';

const SCHEME_CATEGORIES: Array<'All' | GovernmentScheme['category']> = [
  'All',
  'Housing & Water',
  'Agriculture',
  'Employment',
  'Health & Sanitation',
];

export function VillageAndSchemesPage({ village, schemes }: VillageAndSchemesPageProps) {
  const [activeTab, setActiveTab] = useState<SectionTab>('overview');
  const [schemeCategory, setSchemeCategory] =
    useState<'All' | GovernmentScheme['category']>('All');
  const [expandedSchemeIds, setExpandedSchemeIds] = useState<string[]>(
    schemes[0]?.id ? [schemes[0].id] : []
  );

  const filteredSchemes =
    schemeCategory === 'All'
      ? schemes
      : schemes.filter((s) => s.category === schemeCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-6 space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-emerald-800">
            {village.block} · {village.district} · PIN {village.pinCode}
          </p>
          <h1 className="text-3xl font-display font-bold text-slate-900">
            Village Information & Government Schemes
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Explore village history, ward-level demographics, elected Panchayat members, public amenities, and active welfare schemes.
          </p>
        </div>

        {/* Segmented Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-lg w-fit">
          {(
            [
              { id: 'overview', label: 'Village Overview' },
              { id: 'demographics', label: 'Population & Wards' },
              { id: 'members', label: 'Panchayat Members' },
              { id: 'facilities', label: 'Facilities & Works' },
              { id: 'schemes', label: 'Government Schemes' },
            ] as Array<{ id: SectionTab; label: string }>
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
      </div>

      {/* Clear Demo Data Banner */}
      <div className="border border-blue-200 bg-blue-50/60 rounded-lg p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
        <Info className="w-4 h-4 text-blue-800 mt-0.5 shrink-0" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-blue-950">Sample / Demo Data:</strong> Village demographics, Panchayat member directory, infrastructure projects, and scheme summaries shown below are demonstration sample data for community project evaluation.
        </p>
      </div>

      {/* Tab 1: Overview & History */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl font-display font-bold text-slate-900">
              History & Governance Profile
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">{village.history}</p>

            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-200">
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <dt className="text-xs text-slate-500">Established</dt>
                <dd className="mt-1 text-xl font-display font-bold text-slate-900 tabular-nums">
                  {village.establishedYear}
                </dd>
              </div>
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <dt className="text-xs text-slate-500">Total Area</dt>
                <dd className="mt-1 text-xl font-display font-bold text-slate-900 tabular-nums">
                  {village.areaSqKm} sq km
                </dd>
              </div>
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <dt className="text-xs text-slate-500">Literacy Rate</dt>
                <dd className="mt-1 text-xl font-display font-bold text-emerald-800 tabular-nums">
                  {village.literacyRate}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-100 h-72">
              <img
                src="/src/assets/images/gram_sabha_meeting_1796740328229.jpg"
                alt="Sundarpur Gram Sabha meeting in sunlit village pavilion"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-xs text-slate-500">
              Gram Sabha participatory review session at Sundarpur Panchayat Bhavan pavilion.
            </p>
          </div>
        </div>
      )}

      {/* Tab 2: Population & Demographics */}
      {activeTab === 'demographics' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-900">
                Ward-Wise Population & Tap Water Coverage
              </h2>
              <p className="text-sm text-slate-600">
                Verified census and household survey data across all 8 wards of Sundarpur.
              </p>
            </div>
            <p className="text-xs font-mono tabular-nums text-slate-600">
              Total Population: {village.totalPopulation.toLocaleString('en-IN')} · Households:{' '}
              {village.totalHouseholds.toLocaleString('en-IN')}
            </p>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Ward</th>
                  <th className="py-3 px-4">Locality Name</th>
                  <th className="py-3 px-4 text-right">Households</th>
                  <th className="py-3 px-4 text-right">Male</th>
                  <th className="py-3 px-4 text-right">Female</th>
                  <th className="py-3 px-4 text-right">Total Population</th>
                  <th className="py-3 px-4 text-right">Tap Water Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 tabular-nums">
                {village.wardDemographics.map((w) => (
                  <tr key={w.ward} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-semibold text-blue-900">
                      Ward {w.ward}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">{w.locality}</td>
                    <td className="py-3 px-4 text-right text-slate-700">{w.households}</td>
                    <td className="py-3 px-4 text-right text-slate-700">{w.male}</td>
                    <td className="py-3 px-4 text-right text-slate-700">{w.female}</td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">
                      {w.population}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-800">
                      {w.tapWaterCoverage}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Panchayat Members */}
      {activeTab === 'members' && (
        <div className="space-y-5">
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-900">
              Elected Representatives & Panchayat Officials
            </h2>
            <p className="text-sm text-slate-600">
              Direct contact information and public office hours for village leadership.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {village.members.map((member) => (
              <div
                key={member.id}
                className="border border-slate-200 rounded-lg p-5 bg-white space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-emerald-800">{member.ward}</p>
                    <h3 className="text-base font-display font-bold text-slate-900 mt-0.5">
                      {member.name}
                    </h3>
                    <p className="text-xs font-semibold text-blue-800">{member.role}</p>
                  </div>
                  <Users className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{member.responsibility}</p>
                <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                  <div>Hours: {member.officeHours}</div>
                  <div className="flex items-center gap-1.5 font-mono tabular-nums text-slate-900">
                    <Phone className="w-3.5 h-3.5 text-blue-800" aria-hidden="true" />
                    <span>{member.contact}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Public Facilities & Development Works */}
      {activeTab === 'facilities' && (
        <div className="space-y-10">
          <div className="space-y-4">
            <h2 className="text-2xl font-display font-bold text-slate-900">
              Public Facilities & Civic Infrastructure
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {village.facilities.map((fac) => (
                <div
                  key={fac.id}
                  className="border border-slate-200 rounded-lg p-5 bg-white space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-blue-800">{fac.category}</span>
                    <StatusText status={fac.status} />
                  </div>
                  <h3 className="text-base font-display font-semibold text-slate-900 flex items-start gap-2">
                    <Building2 className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{fac.name}</span>
                  </h3>
                  <p className="text-xs text-slate-600">{fac.location}</p>
                  <p className="text-xs text-slate-500 pt-1">{fac.timings}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-display font-bold text-slate-900">
              Village Development Works (FY 2026–27)
            </h2>
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 bg-white">
              {village.projects.map((prj) => (
                <div
                  key={prj.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{prj.ward}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">Budget: {prj.budget}</span>
                      <span aria-hidden="true">·</span>
                      <span>Target: {prj.completionTarget}</span>
                    </div>
                    <h3 className="text-base font-display font-semibold text-slate-900">
                      {prj.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="w-36">
                      <div className="flex justify-between text-xs mb-1 tabular-nums">
                        <span className="text-slate-500">Progress</span>
                        <span className="font-semibold text-slate-900">{prj.progress}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-emerald-700"
                          style={{ width: `${prj.progress}%` }}
                        />
                      </div>
                    </div>
                    <StatusText status={prj.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Government Schemes */}
      {activeTab === 'schemes' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-900">
                Central & State Welfare Schemes
              </h2>
              <p className="text-sm text-slate-600">
                Review eligibility rules, required documents, and step-by-step application procedures.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex flex-wrap gap-1.5">
                {SCHEME_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSchemeCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      schemeCategory === cat
                        ? 'bg-blue-800 text-white border-blue-800'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setExpandedSchemeIds(
                    expandedSchemeIds.length === filteredSchemes.length
                      ? []
                      : filteredSchemes.map((s) => s.id)
                  )
                }
                className="px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-md whitespace-nowrap cursor-pointer"
              >
                {expandedSchemeIds.length === filteredSchemes.length
                  ? 'Collapse All'
                  : 'Expand All'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredSchemes.map((scheme) => {
              const isOpen = expandedSchemeIds.includes(scheme.id);
              const toggleOpen = () =>
                setExpandedSchemeIds((prev) =>
                  prev.includes(scheme.id)
                    ? prev.filter((id) => id !== scheme.id)
                    : [...prev, scheme.id]
                );
              return (
                <div
                  key={scheme.id}
                  className="border border-slate-200 rounded-lg bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={toggleOpen}
                    className="w-full text-left p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-emerald-800">{scheme.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{scheme.ministry}</span>
                      </div>
                      <h3 className="text-lg font-display font-bold text-slate-900">
                        {scheme.name}
                      </h3>
                      <p className="text-sm text-slate-600">{scheme.benefitSummary}</p>
                    </div>
                    <span className="text-xs font-semibold text-blue-800 whitespace-nowrap shrink-0">
                      {isOpen ? 'Hide details' : 'View eligibility & steps'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-200 bg-slate-50 p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                          Eligibility Criteria
                        </h4>
                        <ul className="space-y-1.5 text-xs text-slate-700">
                          {scheme.eligibility.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2
                                className="w-3.5 h-3.5 text-emerald-700 mt-0.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                          Required Documents
                        </h4>
                        <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                          {scheme.requiredDocuments.map((doc, idx) => (
                            <li key={idx}>{doc}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">
                          Application Procedure
                        </h4>
                        <ol className="space-y-1.5 text-xs text-slate-700 list-decimal pl-4">
                          {scheme.applicationSteps.map((step, idx) => (
                            <li key={idx}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
