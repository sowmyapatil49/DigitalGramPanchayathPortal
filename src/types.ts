export type CertificateType =
  | 'Birth Certificate'
  | 'Death Certificate'
  | 'Income Certificate'
  | 'Caste Certificate'
  | 'Residence Certificate';

export type ApplicationStatus = 'Pending' | 'Under Review' | 'Approved' | 'Rejected';

export type ComplaintCategory =
  | 'Water'
  | 'Roads'
  | 'Electricity'
  | 'Sanitation'
  | 'Other'
  | 'Water Supply'
  | 'Roads & Drainage'
  | 'Electricity & Streetlights'
  | 'Sanitation & Waste'
  | 'Primary Healthcare';

export type ComplaintStatus = 'Submitted' | 'In Review' | 'In Progress' | 'Resolved' | 'Closed';

export type NoticeCategory = 'Gram Sabha' | 'Public Notice' | 'Development Update';

export type PortalPage =
  | 'home'
  | 'services'
  | 'complaints'
  | 'village'
  | 'notices'
  | 'auth'
  | 'admin-login'
  | 'profile'
  | 'admin';

export interface SafeCitizen {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  ward: number;
  address: string;
  aadhaarLast4?: string;
  createdAt: string;
}

export interface CertificateApplication {
  id: string;
  referenceId: string;
  citizenId: string;
  applicantName: string;
  applicantPhone: string;
  applicantAddress: string;
  ward: number;
  certificateType: CertificateType;
  details: Record<string, string>;
  status: ApplicationStatus;
  adminRemarks: string;
  isDemo?: boolean;
  submittedAt: string;
  updatedAt: string;
}

export interface ComplaintRecord {
  id: string;
  referenceId: string;
  citizenId: string;
  citizenName: string;
  citizenPhone: string;
  ward: number;
  category: ComplaintCategory;
  location: string;
  subject: string;
  description: string;
  status: ComplaintStatus;
  adminRemarks: string;
  isDemo?: boolean;
  submittedAt: string;
  updatedAt: string;
}

export interface NoticeRecord {
  id: string;
  title: string;
  category: NoticeCategory;
  date: string;
  meetingTime?: string;
  venue?: string;
  summary: string;
  isImportant: boolean;
  publishedBy: string;
  createdAt: string;
}

export interface PanchayatMember {
  id: string;
  name: string;
  role: string;
  ward: string;
  responsibility: string;
  officeHours: string;
  contact: string;
}

export interface WardPopulation {
  ward: number;
  locality: string;
  households: number;
  population: number;
  male: number;
  female: number;
  tapWaterCoverage: string;
}

export interface PublicFacility {
  id: string;
  name: string;
  category: string;
  location: string;
  timings: string;
  status: string;
}

export interface DevelopmentProject {
  id: string;
  title: string;
  ward: string;
  budget: string;
  progress: number;
  status: 'Completed' | 'Ongoing' | 'Planned';
  completionTarget: string;
}

export interface GovernmentScheme {
  id: string;
  name: string;
  category: 'Housing & Water' | 'Agriculture' | 'Employment' | 'Health & Sanitation';
  ministry: string;
  benefitSummary: string;
  eligibility: string[];
  requiredDocuments: string[];
  applicationSteps: string[];
}

export interface VillageInfo {
  panchayatName: string;
  block: string;
  district: string;
  state: string;
  pinCode: string;
  establishedYear: number;
  areaSqKm: number;
  totalHouseholds: number;
  totalPopulation: number;
  literacyRate: string;
  helplineNumber: string;
  officeEmail: string;
  officeHours: string;
  nextGramSabhaDate: string;
  history: string;
  wardDemographics: WardPopulation[];
  members: PanchayatMember[];
  facilities: PublicFacility[];
  projects: DevelopmentProject[];
}

export interface DemoReferenceHint {
  referenceId: string;
  phone: string;
  label: string;
  status: string;
}

export interface PublicOverviewResponse {
  stats: {
    registeredCitizens: number;
    totalApplications: number;
    issuedCertificates: number;
    totalComplaints: number;
    resolvedComplaints: number;
    activeSchemes: number;
    activeNotices: number;
  };
  village: VillageInfo;
  schemes: GovernmentScheme[];
  notices: NoticeRecord[];
  recentPublicResolutions: Array<{
    referenceId: string;
    category: ComplaintCategory;
    ward: number;
    location: string;
    status: ComplaintStatus;
    adminRemarks: string;
    isDemo?: boolean;
    updatedAt: string;
  }>;
  demoReferences: {
    applications: DemoReferenceHint[];
    complaints: DemoReferenceHint[];
  };
}

export interface TrackResult {
  kind: 'certificate' | 'complaint';
  referenceId: string;
  title: string;
  applicantName: string;
  ward: number;
  status: string;
  adminRemarks: string;
  isDemo?: boolean;
  submittedAt: string;
  updatedAt: string;
}

export interface AdminDashboardResponse {
  stats: {
    totalCitizens: number;
    totalApplications: number;
    pendingApplications: number;
    approvedApplications: number;
    rejectedApplications: number;
    totalComplaints: number;
    openComplaints: number;
    resolvedComplaints: number;
    totalNotices: number;
  };
  citizens: SafeCitizen[];
  applications: CertificateApplication[];
  complaints: ComplaintRecord[];
  notices: NoticeRecord[];
}
