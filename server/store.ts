import fs from 'node:fs';
import path from 'node:path';
import type {
  CertificateApplication,
  CitizenRecord,
  ComplaintRecord,
  PanchayatDatabase,
  SafeCitizen,
} from './types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'panchayat-db.json');

function createDemoApplications(): CertificateApplication[] {
  return [
    {
      id: 'app-demo-1',
      referenceId: 'CERT-2026-1001',
      citizenId: 'demo-citizen',
      applicantName: 'Sunita Devi (Demo)',
      applicantPhone: '9800001001',
      applicantAddress: 'House 14, North Main Bazaar, Ward 1, Sundarpur',
      ward: 1,
      certificateType: 'Birth Certificate',
      details: {
        childName: 'Aarav Kumar',
        dateOfBirth: '2026-11-12',
        gender: 'Male',
        placeOfBirth: 'Sundarpur PHC',
        fatherName: 'Manoj Kumar',
        motherName: 'Sunita Devi',
      },
      status: 'Approved',
      adminRemarks: 'Demo record: Verified against Sundarpur PHC birth register.',
      isDemo: true,
      submittedAt: '2026-11-28T09:30:00.000Z',
      updatedAt: '2026-12-01T14:15:00.000Z',
    },
    {
      id: 'app-demo-2',
      referenceId: 'CERT-2026-1002',
      citizenId: 'demo-citizen',
      applicantName: 'Harish Gowda (Demo)',
      applicantPhone: '9800001002',
      applicantAddress: 'Plot 27, School Lane, Ward 4, Sundarpur',
      ward: 4,
      certificateType: 'Income Certificate',
      details: {
        familyHead: 'Harish Gowda',
        occupation: 'Smallholder Farmer',
        annualIncome: '84000',
        purpose: 'Post-Matric Scholarship Application',
      },
      status: 'Under Review',
      adminRemarks: 'Demo record: Forwarded to Ward 4 Revenue Desk for income verification.',
      isDemo: true,
      submittedAt: '2026-12-03T11:20:00.000Z',
      updatedAt: '2026-12-05T10:00:00.000Z',
    },
    {
      id: 'app-demo-3',
      referenceId: 'CERT-2026-1003',
      citizenId: 'demo-citizen',
      applicantName: 'Lakshmi Narayanan (Demo)',
      applicantPhone: '9800001003',
      applicantAddress: 'House 8, Temple Road, Ward 2, Sundarpur',
      ward: 2,
      certificateType: 'Residence Certificate',
      details: {
        yearsOfStay: '16',
        idReference: 'KA-VIK-449821',
        purpose: 'Jal Jeevan Tap Connection',
      },
      status: 'Pending',
      adminRemarks: 'Demo record: Awaiting Ward 2 member verification.',
      isDemo: true,
      submittedAt: '2026-12-07T08:45:00.000Z',
      updatedAt: '2026-12-07T08:45:00.000Z',
    },
    {
      id: 'app-demo-4',
      referenceId: 'CERT-2026-1004',
      citizenId: 'demo-citizen',
      applicantName: 'Pradeep Naik (Demo)',
      applicantPhone: '9800001004',
      applicantAddress: 'House 42, Dairy Cooperative Layout, Ward 6, Sundarpur',
      ward: 6,
      certificateType: 'Caste Certificate',
      details: {
        beneficiaryName: 'Pradeep Naik',
        parentName: 'Shankar Naik',
        category: 'OBC',
        subCaste: 'Kuruba',
      },
      status: 'Pending',
      adminRemarks: 'Demo record: Received in verification queue.',
      isDemo: true,
      submittedAt: '2026-12-08T13:10:00.000Z',
      updatedAt: '2026-12-08T13:10:00.000Z',
    },
  ];
}

function createDemoComplaints(): ComplaintRecord[] {
  return [
    {
      id: 'cmp-demo-1',
      referenceId: 'CMP-2026-2001',
      citizenId: 'demo-citizen',
      citizenName: 'Maheshappa R. (Demo)',
      citizenPhone: '9800002001',
      ward: 2,
      location: 'Near Old Tank Road, Ward 2, Sundarpur',
      category: 'Water',
      subject: 'Leaking drinking water main pipe valve',
      description:
        'Main supply valve near Old Tank Road has been leaking during morning water supply hours, causing water loss and slippery pavement.',
      status: 'Resolved',
      adminRemarks: 'Demo record: Replaced faulty 2-inch gate valve and tested pressure.',
      isDemo: true,
      submittedAt: '2026-11-26T07:45:00.000Z',
      updatedAt: '2026-11-29T16:30:00.000Z',
    },
    {
      id: 'cmp-demo-2',
      referenceId: 'CMP-2026-2002',
      citizenId: 'demo-citizen',
      citizenName: 'Rekha Patil (Demo)',
      citizenPhone: '9800002002',
      ward: 5,
      location: 'Kaveri Canal Link Road, Ward 5, Sundarpur',
      category: 'Roads',
      subject: 'Potholes and blocked side culvert near canal bridge',
      description:
        'Stormwater drain grating is silted and two potholes need gravel patching before school bus timings.',
      status: 'In Progress',
      adminRemarks: 'Demo record: Desilting crew assigned; cold-mix patching scheduled.',
      isDemo: true,
      submittedAt: '2026-12-04T10:15:00.000Z',
      updatedAt: '2026-12-06T11:20:00.000Z',
    },
    {
      id: 'cmp-demo-3',
      referenceId: 'CMP-2026-2003',
      citizenId: 'demo-citizen',
      citizenName: 'Suresh Babu (Demo)',
      citizenPhone: '9800002003',
      ward: 8,
      location: 'New Solar Extension Cross, Ward 8, Sundarpur',
      category: 'Electricity',
      subject: 'Two LED streetlight poles not illuminating at night',
      description:
        'Solar battery controller on pole #14 and #15 near the northern turn has not switched on for 3 nights.',
      status: 'In Review',
      adminRemarks: 'Demo record: Assigned to village solar maintenance technician.',
      isDemo: true,
      submittedAt: '2026-12-07T18:10:00.000Z',
      updatedAt: '2026-12-08T09:30:00.000Z',
    },
    {
      id: 'cmp-demo-4',
      referenceId: 'CMP-2026-2004',
      citizenId: 'demo-citizen',
      citizenName: 'Ananya Kulkarni (Demo)',
      citizenPhone: '9800002004',
      ward: 3,
      location: 'Health Centre Colony Lane 2, Ward 3, Sundarpur',
      category: 'Sanitation',
      subject: 'Missed door-to-door dry waste collection cart',
      description:
        'Waste segregation cart skipped Lane 2 for the past two days; bins at the corner are full.',
      status: 'Submitted',
      adminRemarks: 'Demo record: Logged for morning sanitation supervisor briefing.',
      isDemo: true,
      submittedAt: '2026-12-09T09:05:00.000Z',
      updatedAt: '2026-12-09T09:05:00.000Z',
    },
  ];
}

function createInitialSeed(): PanchayatDatabase {
  const now = new Date().toISOString();
  return {
    adminCredentialHash: null,
    citizens: [],
    applications: createDemoApplications(),
    complaints: createDemoComplaints(),
    notices: [
      {
        id: 'not-01',
        title: 'Winter Gram Sabha General Assembly & Budget Review',
        category: 'Gram Sabha',
        date: '2026-12-18',
        meetingTime: '10:30 AM – 01:30 PM',
        venue: 'Sundarpur Gram Panchayat Bhavan Courtyard',
        summary:
          'All registered adult residents across Wards 1–8 are invited to review the FY 2026–27 rural road maintenance budget, Jal Jeevan household tap connections, and beneficiary verification for housing grants.',
        isImportant: true,
        publishedBy: 'Panchayat Secretary Office (Demo)',
        createdAt: now,
      },
      {
        id: 'not-02',
        title: 'Solar Streetlight Phase II Installation Schedule (Wards 5 to 8)',
        category: 'Development Update',
        date: '2026-12-12',
        summary:
          '48 new LED solar streetlight poles will be installed along main link roads in Wards 5, 6, 7, and 8 between December 12 and December 20. Residents may report dark stretches through the online Complaint portal.',
        isImportant: true,
        publishedBy: 'Village Works Committee (Demo)',
        createdAt: now,
      },
      {
        id: 'not-03',
        title: 'Overhead Water Tank Cleaning & Supply Timing Adjustment',
        category: 'Public Notice',
        date: '2026-12-10',
        summary:
          'Routine chlorination and cleaning of the central 1.5 Lakh Litre overhead water tank will take place on Sunday from 11:00 AM to 03:00 PM. Morning supply (06:00 AM – 09:00 AM) remains unchanged.',
        isImportant: false,
        publishedBy: 'Rural Water Supply Desk (Demo)',
        createdAt: now,
      },
      {
        id: 'not-04',
        title: 'Free Livestock Vaccination & Soil Health Card Camp',
        category: 'Public Notice',
        date: '2026-12-15',
        meetingTime: '09:00 AM – 04:00 PM',
        venue: 'Veterinary Sub-Centre, Ward 3',
        summary:
          'District Agriculture and Animal Husbandry teams will conduct free FMD vaccination for cattle and distribute updated Soil Health Cards to farmers. Bring Aadhaar and land passbook copies.',
        isImportant: false,
        publishedBy: 'Agriculture Extension Desk (Demo)',
        createdAt: now,
      },
      {
        id: 'not-05',
        title: 'Property & Water Tax Early Payment Rebate (10% Waiver)',
        category: 'Public Notice',
        date: '2026-12-05',
        summary:
          'Households clearing annual Gram Panchayat house and water tax before December 31, 2026 are eligible for a 10% early-settlement rebate at the e-Seva counter.',
        isImportant: false,
        publishedBy: 'Revenue & Tax Desk (Demo)',
        createdAt: now,
      },
    ],
    schemes: [
      {
        id: 'sch-01',
        name: 'Pradhan Mantri Awas Yojana – Gramin (PMAY-G)',
        category: 'Housing & Water',
        ministry: 'Ministry of Rural Development',
        benefitSummary:
          'Financial assistance of ₹1,20,000 (plain areas) for construction of pucca houses with basic sanitation and LPG connectivity for eligible houseless or kutcha-house families.',
        eligibility: [
          'Listed in the Socio-Economic Caste Census (SECC-2011) or Awaas+ verified beneficiary list.',
          'Family must not own a pucca house anywhere in India.',
          'Priority given to SC/ST households, landless labourers, and widows.',
        ],
        requiredDocuments: [
          'Aadhaar Card of head of family',
          'MGNREGA Job Card number',
          'Active Bank Passbook (seeded with Aadhaar)',
          'Swachh Bharat Mission (SBM) registration number',
          'Affidavit confirming no pucca house ownership',
        ],
        applicationSteps: [
          'Verify household inclusion in the Ward SECC / Awaas+ list during the Gram Sabha meeting.',
          'Submit Aadhaar, Bank Passbook, and Job Card copies to the Panchayat Secretary.',
          'Geo-tagged inspection of existing dwelling is conducted by the Village Engineer.',
          'Installments are transferred directly via DBT into the beneficiary bank account.',
        ],
      },
      {
        id: 'sch-02',
        name: 'Jal Jeevan Mission (Har Ghar Jal)',
        category: 'Housing & Water',
        ministry: 'Ministry of Jal Shakti',
        benefitSummary:
          'Provides Functional Household Tap Connection (FHTC) supplying 55 litres per capita per day of potable drinking water to every rural household.',
        eligibility: [
          'Permanent resident household within Sundarpur Gram Panchayat limits (Wards 1–8).',
          'Household currently without an active functional metered tap connection.',
        ],
        requiredDocuments: [
          'Residence Certificate or Ration Card',
          'Aadhaar Card of household applicant',
          'House Tax receipt or Ward verification slip',
        ],
        applicationSteps: [
          'Apply for a household tap connection through the Village Water & Sanitation Committee (VWSC).',
          'Submit residence proof and ward number at the Gram Panchayat e-Seva desk.',
          'Pipeline feasibility and tap connection installation is completed within 15 working days.',
        ],
      },
      {
        id: 'sch-03',
        name: 'Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)',
        category: 'Employment',
        ministry: 'Ministry of Rural Development',
        benefitSummary:
          'Guarantees 100 days of wage employment per financial year to every rural household whose adult members volunteer to do unskilled manual work.',
        eligibility: [
          'Adult resident (18 years or older) of Sundarpur Gram Panchayat.',
          'Willing to perform unskilled manual work on village public asset projects.',
        ],
        requiredDocuments: [
          'Aadhaar Card for all adult applicants in the household',
          'Passport-size photographs (2 copies)',
          'Bank or Post Office Passbook for direct wage transfer',
          'Residence proof / Ration Card',
        ],
        applicationSteps: [
          'Submit Job Card registration request at the Gram Panchayat office or during Gram Sabha.',
          'Receive verified Job Card with unique household ID within 15 days.',
          'Submit work demand application; work is allocated within 15 days or unemployment allowance applies.',
        ],
      },
      {
        id: 'sch-04',
        name: 'PM-KISAN Samman Nidhi',
        category: 'Agriculture',
        ministry: 'Ministry of Agriculture & Farmers Welfare',
        benefitSummary:
          'Direct income support of ₹6,000 per year in three equal installments of ₹2,000 every four months to eligible landholding farmer families.',
        eligibility: [
          'Small and marginal landholding farmer families with cultivable land records.',
          'Bank account must have Aadhaar e-KYC completed.',
          'Excludes institutional landholders and income-tax paying professionals.',
        ],
        requiredDocuments: [
          'Aadhaar Card',
          'Land ownership record (Khatauni / 7-12 Extract)',
          'Aadhaar-linked Bank Passbook',
          'Mobile number for OTP e-KYC',
        ],
        applicationSteps: [
          'Complete land record verification with the Village Revenue Officer (Patwari / Lekhpal).',
          'Register on the PM-KISAN portal or via the Gram Panchayat CSC / e-Seva Kendra.',
          'Complete biometric or OTP-based e-KYC to activate direct bank transfers.',
        ],
      },
      {
        id: 'sch-05',
        name: 'Swachh Bharat Mission – Gramin (Phase II)',
        category: 'Health & Sanitation',
        ministry: 'Ministry of Drinking Water & Sanitation',
        benefitSummary:
          '₹12,000 incentive for Individual Household Latrine (IHHL) construction plus community solid & liquid waste management infrastructure.',
        eligibility: [
          'Rural households without an existing functional sanitary toilet.',
          'BPL families and identified APL categories (SC/ST, small farmers, women-headed households).',
        ],
        requiredDocuments: [
          'Aadhaar Card',
          'Bank Passbook',
          'Passport-size photograph',
          'Ward Member verification slip',
        ],
        applicationSteps: [
          'Register household requirement at the Gram Panchayat Sanitation Desk.',
          'Complete construction as per approved twin-pit or septic design.',
          'Submit geo-tagged completion photo for direct DBT incentive disbursement.',
        ],
      },
      {
        id: 'sch-06',
        name: 'Ayushman Bharat – PM Jan Arogya Yojana (AB-PMJAY)',
        category: 'Health & Sanitation',
        ministry: 'National Health Authority',
        benefitSummary:
          'Cashless health insurance cover of ₹5,00,000 per family per year for secondary and tertiary care hospitalization across empanelled public and private hospitals.',
        eligibility: [
          'Families listed in SECC-2011 rural deprivation criteria or holding eligible state ration cards.',
          'Senior citizens aged 70+ are covered under the expanded Ayushman Vay Vandana provision.',
        ],
        requiredDocuments: [
          'Aadhaar Card',
          'Ration Card / Family ID',
          'Active mobile number',
        ],
        applicationSteps: [
          'Check family eligibility at the Sundarpur e-Seva Kendra or Primary Health Centre.',
          'Complete Aadhaar e-KYC to generate your Ayushman Golden Card.',
          'Present Golden Card at any empanelled hospital for cashless treatment.',
        ],
      },
    ],
    village: {
      panchayatName: 'Sundarpur Gram Panchayat',
      block: 'Kanakpura Development Block',
      district: 'Vikasnagar District',
      state: 'Karnataka',
      pinCode: '562114',
      establishedYear: 1962,
      areaSqKm: 18.4,
      totalHouseholds: 1142,
      totalPopulation: 4860,
      literacyRate: '81.4%',
      helplineNumber: '1800-180-5501',
      officeEmail: 'demo@sundarpurgp.example.org',
      officeHours: 'Mon – Sat · 10:00 AM – 05:00 PM',
      nextGramSabhaDate: '18 Dec 2026',
      history:
        'Established in 1962 under the Panchayat Raj framework, Sundarpur Gram Panchayat encompasses eight vibrant agricultural wards known for millet cultivation, dairy cooperatives, and rainwater harvesting. Over the past decade, the Panchayat has transitioned from manual paper registers to solar-powered e-Seva delivery, achieving 96% household tap-water coverage and 100% LED public street lighting across main corridors.',
      wardDemographics: [
        { ward: 1, locality: 'North Main Bazaar', households: 158, population: 672, male: 344, female: 328, tapWaterCoverage: '100%' },
        { ward: 2, locality: 'Temple Road & Old Tank', households: 142, population: 604, male: 306, female: 298, tapWaterCoverage: '98%' },
        { ward: 3, locality: 'Health Centre Colony', households: 164, population: 698, male: 352, female: 346, tapWaterCoverage: '100%' },
        { ward: 4, locality: 'School Lane & East Park', households: 136, population: 578, male: 294, female: 284, tapWaterCoverage: '97%' },
        { ward: 5, locality: 'Kaveri Canal Hamlet', households: 148, population: 629, male: 319, female: 310, tapWaterCoverage: '95%' },
        { ward: 6, locality: 'Dairy Cooperative Layout', households: 130, population: 553, male: 280, female: 273, tapWaterCoverage: '94%' },
        { ward: 7, locality: 'South Agricultural Belt', households: 139, population: 591, male: 301, female: 290, tapWaterCoverage: '92%' },
        { ward: 8, locality: 'New Solar Extension', households: 125, population: 535, male: 271, female: 264, tapWaterCoverage: '93%' },
      ],
      members: [
        {
          id: 'mem-1',
          name: 'Smt. Kavita Deshmukh',
          role: 'Sarpanch (Panchayat President)',
          ward: 'All Wards (1–8)',
          responsibility: 'Overall village governance, Gram Sabha chairperson, budget sanctioning',
          officeHours: 'Mon–Sat, 10:30 AM – 02:00 PM',
          contact: '080-2845-1101',
        },
        {
          id: 'mem-2',
          name: 'Shri Rajeshwar Gowda',
          role: 'Up-Sarpanch (Vice President)',
          ward: 'Ward 3',
          responsibility: 'Roads, drainage works, and rural water supply supervision',
          officeHours: 'Mon–Fri, 11:00 AM – 03:00 PM',
          contact: '080-2845-1102',
        },
        {
          id: 'mem-3',
          name: 'Shri Mahesh Kulkarni',
          role: 'Panchayat Development Officer (PDO)',
          ward: 'Administration',
          responsibility: 'Certificate verification, scheme implementation, official records',
          officeHours: 'Mon–Sat, 10:00 AM – 05:00 PM',
          contact: '080-2845-1103',
        },
        {
          id: 'mem-4',
          name: 'Smt. Anitha Rao',
          role: 'Ward Member & Health Convener',
          ward: 'Wards 1 & 2',
          responsibility: 'Sanitation, Anganwadi coordination, maternal health camps',
          officeHours: 'Tue, Thu, Sat, 10:30 AM – 01:00 PM',
          contact: '080-2845-1104',
        },
        {
          id: 'mem-5',
          name: 'Shri Prakash Naik',
          role: 'Ward Member & Agriculture Convener',
          ward: 'Wards 5 & 6',
          responsibility: 'Irrigation channels, MGNREGA worksite supervision, crop advisories',
          officeHours: 'Mon, Wed, Fri, 10:30 AM – 01:30 PM',
          contact: '080-2845-1105',
        },
        {
          id: 'mem-6',
          name: 'Smt. Meenakshi Patil',
          role: 'Ward Member & Education Convener',
          ward: 'Wards 7 & 8',
          responsibility: 'Government school infrastructure, youth digital literacy centre',
          officeHours: 'Mon–Fri, 02:00 PM – 04:30 PM',
          contact: '080-2845-1106',
        },
      ],
      facilities: [
        { id: 'fac-1', name: 'Sundarpur Primary Health Centre (PHC)', category: 'Healthcare', location: 'Ward 3, Main Road', timings: '24x7 Emergency · OPD 09:00–16:00', status: 'Operational' },
        { id: 'fac-2', name: 'Government Model High School & Library', category: 'Education', location: 'Ward 4, School Lane', timings: 'Mon–Sat · 09:00–16:30', status: 'Operational' },
        { id: 'fac-3', name: 'Gram Panchayat e-Seva & CSC Centre', category: 'Digital Services', location: 'Panchayat Bhavan, Ward 1', timings: 'Mon–Sat · 10:00–17:00', status: 'Operational' },
        { id: 'fac-4', name: 'Overhead Water Reservoir (1.5 Lakh L)', category: 'Water Supply', location: 'Ward 2, Tank Hill', timings: 'Daily Supply 06:00–09:00 & 17:00–19:00', status: 'Operational' },
        { id: 'fac-5', name: 'Integrated Anganwadi & Nutrition Hub', category: 'Child Welfare', location: 'Ward 6, Cooperative Cross', timings: 'Mon–Sat · 09:00–14:30', status: 'Operational' },
        { id: 'fac-6', name: 'Solid Waste Segregation & Compost Unit', category: 'Sanitation', location: 'Ward 7 Outskirts', timings: 'Daily Collection 07:00–11:00', status: 'Operational' },
      ],
      projects: [
        { id: 'prj-1', title: 'CC Road & Covered Stormwater Drain (Ward 4–5)', ward: 'Wards 4 & 5', budget: '₹18.50 Lakhs', progress: 82, status: 'Ongoing', completionTarget: 'Jan 2027' },
        { id: 'prj-2', title: 'Solar Streetlight Phase II (48 Poles)', ward: 'Wards 5–8', budget: '₹9.60 Lakhs', progress: 65, status: 'Ongoing', completionTarget: 'Dec 2026' },
        { id: 'prj-3', title: 'Panchayat Bhavan Rooftop 15kW Solar Array', ward: 'Ward 1', budget: '₹7.80 Lakhs', progress: 100, status: 'Completed', completionTarget: 'Oct 2026' },
        { id: 'prj-4', title: 'Check-Dam Desilting & Recharge Pit', ward: 'Ward 7', budget: '₹12.00 Lakhs', progress: 100, status: 'Completed', completionTarget: 'Sep 2026' },
      ],
    },
    counters: {
      applicationSeq: 1004,
      complaintSeq: 2004,
    },
  };
}

class LocalJsonStore {
  private db: PanchayatDatabase;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor() {
    this.db = this.load();
  }

  private load(): PanchayatDatabase {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (fs.existsSync(DB_PATH)) {
        const raw = fs.readFileSync(DB_PATH, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PanchayatDatabase>;
        const seed = createInitialSeed();
        const existingApps = Array.isArray(parsed.applications)
          ? parsed.applications.map((a) => ({
              ...a,
              applicantAddress: a.applicantAddress || `Ward ${a.ward}, Sundarpur`,
            }))
          : [];
        const existingComplaints = Array.isArray(parsed.complaints)
          ? parsed.complaints
          : [];

        const shouldSeedDemoApps = existingApps.length === 0;
        const shouldSeedDemoComplaints = existingComplaints.length === 0;

        const loaded: PanchayatDatabase = {
          adminCredentialHash: parsed.adminCredentialHash ?? null,
          citizens: Array.isArray(parsed.citizens) ? parsed.citizens : [],
          applications: shouldSeedDemoApps ? seed.applications : existingApps,
          complaints: shouldSeedDemoComplaints ? seed.complaints : existingComplaints,
          notices:
            Array.isArray(parsed.notices) && parsed.notices.length > 0
              ? parsed.notices
              : seed.notices,
          schemes:
            Array.isArray(parsed.schemes) && parsed.schemes.length > 0
              ? parsed.schemes
              : seed.schemes,
          village: parsed.village ?? seed.village,
          counters: {
            applicationSeq: Math.max(parsed.counters?.applicationSeq ?? 1000, 1004),
            complaintSeq: Math.max(parsed.counters?.complaintSeq ?? 2000, 2004),
          },
        };
        if (shouldSeedDemoApps || shouldSeedDemoComplaints) {
          this.persistSync(loaded);
        }
        return loaded;
      }
    } catch (err) {
      console.error('Failed to read local store, reinitializing:', err);
    }

    const initial = createInitialSeed();
    this.persistSync(initial);
    return initial;
  }

  private persistSync(snapshot: PanchayatDatabase): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tmpPath = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(snapshot, null, 2), 'utf8');
    fs.renameSync(tmpPath, DB_PATH);
  }

  public getData(): PanchayatDatabase {
    return this.db;
  }

  public async save(): Promise<void> {
    const snapshot = JSON.stringify(this.db, null, 2);
    this.writeQueue = this.writeQueue.then(async () => {
      if (!fs.existsSync(DATA_DIR)) {
        await fs.promises.mkdir(DATA_DIR, { recursive: true });
      }
      const tmpPath = `${DB_PATH}.tmp`;
      await fs.promises.writeFile(tmpPath, snapshot, 'utf8');
      await fs.promises.rename(tmpPath, DB_PATH);
    });
    return this.writeQueue;
  }

  public sanitizeCitizen(citizen: CitizenRecord): SafeCitizen {
    const { passwordHash: _ignored, ...safe } = citizen;
    return safe;
  }
}

export const store = new LocalJsonStore();
