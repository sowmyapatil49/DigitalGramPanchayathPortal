import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  createSessionToken,
  hashPassword,
  requireAdmin,
  requireCitizen,
  safeCompareStrings,
  verifyPassword,
  verifySessionToken,
  type AuthenticatedRequest,
} from './server/auth.ts';
import { store } from './server/store.ts';
import type {
  ApplicationStatus,
  CertificateApplication,
  CertificateType,
  ComplaintCategory,
  ComplaintRecord,
  ComplaintStatus,
  NoticeCategory,
  NoticeRecord,
} from './server/types.ts';

const CERTIFICATE_TYPES: CertificateType[] = [
  'Birth Certificate',
  'Death Certificate',
  'Income Certificate',
  'Caste Certificate',
  'Residence Certificate',
];

const APPLICATION_STATUSES: ApplicationStatus[] = [
  'Pending',
  'Under Review',
  'Approved',
  'Rejected',
];

const COMPLAINT_CATEGORIES: ComplaintCategory[] = [
  'Water',
  'Roads',
  'Electricity',
  'Sanitation',
  'Other',
  'Water Supply',
  'Roads & Drainage',
  'Electricity & Streetlights',
  'Sanitation & Waste',
  'Primary Healthcare',
];

const COMPLAINT_STATUSES: ComplaintStatus[] = [
  'Submitted',
  'In Review',
  'In Progress',
  'Resolved',
  'Closed',
];

const NOTICE_CATEGORIES: NoticeCategory[] = [
  'Gram Sabha',
  'Public Notice',
  'Development Update',
];

function cleanStr(val: unknown, maxLen = 300): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone: string): boolean {
  return /^\d{10}$/.test(phone);
}

function extractOptionalCitizenId(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session || session.role !== 'citizen') return null;
  return session.sub;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Public overview (no real user PII exposed; demo references explicitly marked isDemo)
  app.get('/api/public/overview', (_req, res) => {
    const db = store.getData();
    const resolvedComplaints = db.complaints.filter(
      (c) => c.status === 'Resolved' || c.status === 'Closed'
    ).length;
    const issuedCertificates = db.applications.filter((a) => a.status === 'Approved').length;

    const recentPublicResolutions = db.complaints
      .filter((c) => c.status === 'Resolved' || c.status === 'Closed')
      .slice(0, 6)
      .map((c) => ({
        referenceId: c.referenceId,
        category: c.category,
        ward: c.ward,
        location: c.location,
        status: c.status,
        adminRemarks: c.adminRemarks,
        isDemo: Boolean(c.isDemo),
        updatedAt: c.updatedAt,
      }));

    const demoApplicationRefs = db.applications
      .filter((a) => a.isDemo)
      .slice(0, 3)
      .map((a) => ({
        referenceId: a.referenceId,
        phone: a.applicantPhone,
        label: a.certificateType,
        status: a.status,
      }));

    const demoComplaintRefs = db.complaints
      .filter((c) => c.isDemo)
      .slice(0, 3)
      .map((c) => ({
        referenceId: c.referenceId,
        phone: c.citizenPhone,
        label: c.category,
        status: c.status,
      }));

    res.json({
      stats: {
        registeredCitizens: db.citizens.length,
        totalApplications: db.applications.length,
        issuedCertificates,
        totalComplaints: db.complaints.length,
        resolvedComplaints,
        activeSchemes: db.schemes.length,
        activeNotices: db.notices.length,
      },
      village: db.village,
      schemes: db.schemes,
      notices: db.notices,
      recentPublicResolutions,
      demoReferences: {
        applications: demoApplicationRefs,
        complaints: demoComplaintRefs,
      },
    });
  });

  // Public Reference Tracking (requires Reference ID + 10-digit Mobile Number)
  app.post('/api/track', (req, res) => {
    const referenceId = cleanStr(req.body?.referenceId, 40).toUpperCase();
    const phone = cleanStr(req.body?.phone, 15);

    if (!referenceId || !isValidPhone(phone)) {
      res.status(400).json({
        error: 'Enter a valid Reference ID and the 10-digit mobile number used at submission.',
      });
      return;
    }

    const db = store.getData();
    const appRecord = db.applications.find(
      (a) => a.referenceId === referenceId && a.applicantPhone === phone
    );
    if (appRecord) {
      res.json({
        kind: 'certificate',
        referenceId: appRecord.referenceId,
        title: appRecord.certificateType,
        applicantName: appRecord.applicantName,
        ward: appRecord.ward,
        status: appRecord.status,
        adminRemarks: appRecord.adminRemarks,
        isDemo: Boolean(appRecord.isDemo),
        submittedAt: appRecord.submittedAt,
        updatedAt: appRecord.updatedAt,
      });
      return;
    }

    const cmpRecord = db.complaints.find(
      (c) => c.referenceId === referenceId && c.citizenPhone === phone
    );
    if (cmpRecord) {
      res.json({
        kind: 'complaint',
        referenceId: cmpRecord.referenceId,
        title: `${cmpRecord.category}: ${cmpRecord.subject}`,
        applicantName: cmpRecord.citizenName,
        ward: cmpRecord.ward,
        status: cmpRecord.status,
        adminRemarks: cmpRecord.adminRemarks,
        isDemo: Boolean(cmpRecord.isDemo),
        submittedAt: cmpRecord.submittedAt,
        updatedAt: cmpRecord.updatedAt,
      });
      return;
    }

    res.status(404).json({
      error: 'No matching certificate application or complaint found for that Reference ID and mobile number.',
    });
  });

  // Public Certificate Application Submission (works both signed-in and direct demo submission)
  app.post('/api/public/applications', async (req, res) => {
    const db = store.getData();
    const authCitizenId = extractOptionalCitizenId(req);
    const citizen = authCitizenId ? db.citizens.find((c) => c.id === authCitizenId) : undefined;

    const certificateType = req.body?.certificateType as CertificateType;
    if (!CERTIFICATE_TYPES.includes(certificateType)) {
      res.status(400).json({ error: 'Please select a valid certificate type.' });
      return;
    }

    const applicantName = cleanStr(req.body?.applicantName ?? citizen?.fullName, 100);
    const applicantPhone = cleanStr(req.body?.applicantPhone ?? citizen?.phone, 15);
    const applicantAddress = cleanStr(req.body?.applicantAddress ?? citizen?.address, 250);
    const ward = Number(req.body?.ward ?? citizen?.ward ?? 1);

    if (applicantName.length < 2) {
      res.status(400).json({ error: 'Please enter the citizen full name (at least 2 characters).' });
      return;
    }
    if (!isValidPhone(applicantPhone)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (applicantAddress.length < 5) {
      res.status(400).json({ error: 'Please enter a valid residential address.' });
      return;
    }
    if (!Number.isInteger(ward) || ward < 1 || ward > 8) {
      res.status(400).json({ error: 'Please select a valid Ward between 1 and 8.' });
      return;
    }

    const rawDetails = req.body?.details;
    if (!rawDetails || typeof rawDetails !== 'object' || Array.isArray(rawDetails)) {
      res.status(400).json({ error: 'Certificate details are required.' });
      return;
    }

    const sanitizedDetails: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawDetails as Record<string, unknown>)) {
      const key = cleanStr(k, 60);
      const val = cleanStr(v, 300);
      if (key && val) {
        sanitizedDetails[key] = val;
      }
    }

    if (Object.keys(sanitizedDetails).length < 2) {
      res.status(400).json({ error: 'Please fill in all required certificate application details.' });
      return;
    }

    db.counters.applicationSeq += 1;
    const referenceId = `CERT-2026-${db.counters.applicationSeq}`;
    const now = new Date().toISOString();

    const application: CertificateApplication = {
      id: `app-${crypto.randomUUID().slice(0, 8)}`,
      referenceId,
      citizenId: citizen?.id ?? 'guest-demo',
      applicantName,
      applicantPhone,
      applicantAddress,
      ward,
      certificateType,
      details: sanitizedDetails,
      status: 'Pending',
      adminRemarks: 'Recorded in demo portal queue for review (not sent to an official government department).',
      isDemo: true,
      submittedAt: now,
      updatedAt: now,
    };

    db.applications.unshift(application);
    await store.save();

    res.status(201).json({ application });
  });

  // Public Complaint Submission (works both signed-in and direct demo submission)
  app.post('/api/public/complaints', async (req, res) => {
    const db = store.getData();
    const authCitizenId = extractOptionalCitizenId(req);
    const citizen = authCitizenId ? db.citizens.find((c) => c.id === authCitizenId) : undefined;

    const citizenName = cleanStr(req.body?.citizenName ?? citizen?.fullName, 100);
    const citizenPhone = cleanStr(req.body?.citizenPhone ?? citizen?.phone, 15);
    const category = req.body?.category as ComplaintCategory;
    const ward = Number(req.body?.ward ?? citizen?.ward ?? 1);
    const location = cleanStr(req.body?.location ?? citizen?.address, 220);
    const subject = cleanStr(req.body?.subject, 140);
    const description = cleanStr(req.body?.description, 1000);

    if (citizenName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!isValidPhone(citizenPhone)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!COMPLAINT_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Please select a valid complaint category.' });
      return;
    }
    if (!Number.isInteger(ward) || ward < 1 || ward > 8) {
      res.status(400).json({ error: 'Please select a valid Ward between 1 and 8.' });
      return;
    }
    if (location.length < 4) {
      res.status(400).json({ error: 'Please enter the village address or landmark.' });
      return;
    }
    if (description.length < 10) {
      res.status(400).json({ error: 'Please describe the complaint in at least 10 characters.' });
      return;
    }

    const finalSubject =
      subject.length >= 4
        ? subject
        : `${category} issue at ${location.slice(0, 60)}`;

    db.counters.complaintSeq += 1;
    const referenceId = `CMP-2026-${db.counters.complaintSeq}`;
    const now = new Date().toISOString();

    const complaint: ComplaintRecord = {
      id: `cmp-${crypto.randomUUID().slice(0, 8)}`,
      referenceId,
      citizenId: citizen?.id ?? 'guest-demo',
      citizenName,
      citizenPhone,
      ward,
      category,
      location,
      subject: finalSubject,
      description,
      status: 'Submitted',
      adminRemarks: 'Recorded in demo portal queue for review (not sent to an official government department).',
      isDemo: true,
      submittedAt: now,
      updatedAt: now,
    };

    db.complaints.unshift(complaint);
    await store.save();

    res.status(201).json({ complaint });
  });

  // Citizen Registration
  app.post('/api/auth/register', async (req, res) => {
    const fullName = cleanStr(req.body?.fullName, 100);
    const email = cleanStr(req.body?.email, 120).toLowerCase();
    const phone = cleanStr(req.body?.phone, 15);
    const ward = Number(req.body?.ward);
    const address = cleanStr(req.body?.address, 250);
    const aadhaarLast4 = cleanStr(req.body?.aadhaarLast4, 4);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
      return;
    }
    if (!Number.isInteger(ward) || ward < 1 || ward > 8) {
      res.status(400).json({ error: 'Please select a valid Ward number between 1 and 8.' });
      return;
    }
    if (address.length < 5) {
      res.status(400).json({ error: 'Please enter your complete house/street address.' });
      return;
    }
    if (aadhaarLast4 && !/^\d{4}$/.test(aadhaarLast4)) {
      res.status(400).json({ error: 'Aadhaar last 4 digits must be exactly 4 numbers.' });
      return;
    }
    if (password.length < 6 || password.length > 100) {
      res.status(400).json({ error: 'Password must be between 6 and 100 characters.' });
      return;
    }

    const db = store.getData();
    const duplicate = db.citizens.find(
      (c) => c.email === email || c.phone === phone
    );
    if (duplicate) {
      res.status(409).json({
        error: 'An account with this email or mobile number is already registered.',
      });
      return;
    }

    const newCitizen = {
      id: `cit-${crypto.randomUUID().slice(0, 8)}`,
      fullName,
      email,
      phone,
      ward,
      address,
      aadhaarLast4: aadhaarLast4 || undefined,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };

    db.citizens.push(newCitizen);
    await store.save();

    const token = createSessionToken('citizen', newCitizen.id);
    res.status(201).json({
      token,
      citizen: store.sanitizeCitizen(newCitizen),
    });
  });

  // Citizen Login
  app.post('/api/auth/login', (req, res) => {
    const identifier = cleanStr(req.body?.identifier, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!identifier || !password) {
      res.status(400).json({ error: 'Please enter your email or mobile number and password.' });
      return;
    }

    const db = store.getData();
    const citizen = db.citizens.find(
      (c) => c.email === identifier || c.phone === identifier
    );
    if (!citizen || !verifyPassword(password, citizen.passwordHash)) {
      res.status(401).json({ error: 'Invalid email/mobile number or password.' });
      return;
    }

    const token = createSessionToken('citizen', citizen.id);
    res.json({
      token,
      citizen: store.sanitizeCitizen(citizen),
    });
  });

  // Citizen Profile
  app.get('/api/citizen/me', requireCitizen, (req: AuthenticatedRequest, res) => {
    const db = store.getData();
    const citizen = db.citizens.find((c) => c.id === req.session?.sub);
    if (!citizen) {
      res.status(404).json({ error: 'Citizen profile not found.' });
      return;
    }
    res.json({ citizen: store.sanitizeCitizen(citizen) });
  });

  app.patch('/api/citizen/me', requireCitizen, async (req: AuthenticatedRequest, res) => {
    const db = store.getData();
    const citizen = db.citizens.find((c) => c.id === req.session?.sub);
    if (!citizen) {
      res.status(404).json({ error: 'Citizen profile not found.' });
      return;
    }

    const fullName = cleanStr(req.body?.fullName, 100);
    const phone = cleanStr(req.body?.phone, 15);
    const ward = Number(req.body?.ward);
    const address = cleanStr(req.body?.address, 250);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Mobile number must be 10 digits.' });
      return;
    }
    if (!Number.isInteger(ward) || ward < 1 || ward > 8) {
      res.status(400).json({ error: 'Ward must be between 1 and 8.' });
      return;
    }
    if (address.length < 5) {
      res.status(400).json({ error: 'Please enter a valid residential address.' });
      return;
    }

    const phoneConflict = db.citizens.find(
      (c) => c.id !== citizen.id && c.phone === phone
    );
    if (phoneConflict) {
      res.status(409).json({ error: 'Another citizen account already uses this mobile number.' });
      return;
    }

    citizen.fullName = fullName;
    citizen.phone = phone;
    citizen.ward = ward;
    citizen.address = address;
    await store.save();

    res.json({ citizen: store.sanitizeCitizen(citizen) });
  });

  // Citizen Certificate Applications
  app.get('/api/citizen/applications', requireCitizen, (req: AuthenticatedRequest, res) => {
    const db = store.getData();
    const items = db.applications
      .filter((a) => a.citizenId === req.session?.sub)
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    res.json({ applications: items });
  });

  app.post('/api/citizen/applications', requireCitizen, async (req: AuthenticatedRequest, res) => {
    const db = store.getData();
    const citizen = db.citizens.find((c) => c.id === req.session?.sub);
    if (!citizen) {
      res.status(404).json({ error: 'Citizen account not found.' });
      return;
    }

    const certificateType = req.body?.certificateType as CertificateType;
    if (!CERTIFICATE_TYPES.includes(certificateType)) {
      res.status(400).json({ error: 'Please select a valid certificate type.' });
      return;
    }

    const applicantName = cleanStr(req.body?.applicantName || citizen.fullName, 100);
    const applicantPhone = cleanStr(req.body?.applicantPhone || citizen.phone, 15);
    const applicantAddress = cleanStr(req.body?.applicantAddress || citizen.address, 250);
    const ward = Number(req.body?.ward ?? citizen.ward);

    const rawDetails = req.body?.details;
    if (!rawDetails || typeof rawDetails !== 'object' || Array.isArray(rawDetails)) {
      res.status(400).json({ error: 'Certificate details are required.' });
      return;
    }

    const sanitizedDetails: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawDetails as Record<string, unknown>)) {
      const key = cleanStr(k, 60);
      const val = cleanStr(v, 300);
      if (key && val) {
        sanitizedDetails[key] = val;
      }
    }

    if (Object.keys(sanitizedDetails).length < 2) {
      res.status(400).json({ error: 'Please fill in all required certificate application fields.' });
      return;
    }

    db.counters.applicationSeq += 1;
    const referenceId = `CERT-2026-${db.counters.applicationSeq}`;
    const now = new Date().toISOString();

    const application: CertificateApplication = {
      id: `app-${crypto.randomUUID().slice(0, 8)}`,
      referenceId,
      citizenId: citizen.id,
      applicantName,
      applicantPhone,
      applicantAddress,
      ward: Number.isInteger(ward) && ward >= 1 && ward <= 8 ? ward : citizen.ward,
      certificateType,
      details: sanitizedDetails,
      status: 'Pending',
      adminRemarks: 'Recorded in demo portal queue for review (not sent to an official government department).',
      isDemo: true,
      submittedAt: now,
      updatedAt: now,
    };

    db.applications.unshift(application);
    await store.save();

    res.status(201).json({ application });
  });

  // Citizen Complaints
  app.get('/api/citizen/complaints', requireCitizen, (req: AuthenticatedRequest, res) => {
    const db = store.getData();
    const items = db.complaints
      .filter((c) => c.citizenId === req.session?.sub)
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    res.json({ complaints: items });
  });

  app.post('/api/citizen/complaints', requireCitizen, async (req: AuthenticatedRequest, res) => {
    const db = store.getData();
    const citizen = db.citizens.find((c) => c.id === req.session?.sub);
    if (!citizen) {
      res.status(404).json({ error: 'Citizen account not found.' });
      return;
    }

    const category = req.body?.category as ComplaintCategory;
    if (!COMPLAINT_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Please select a valid complaint category.' });
      return;
    }

    const ward = Number(req.body?.ward ?? citizen.ward);
    if (!Number.isInteger(ward) || ward < 1 || ward > 8) {
      res.status(400).json({ error: 'Please select a valid Ward between 1 and 8.' });
      return;
    }

    const citizenName = cleanStr(req.body?.citizenName || citizen.fullName, 100);
    const citizenPhone = cleanStr(req.body?.citizenPhone || citizen.phone, 15);
    const location = cleanStr(req.body?.location || citizen.address, 220);
    const subject = cleanStr(req.body?.subject, 140);
    const description = cleanStr(req.body?.description, 1000);

    if (location.length < 3) {
      res.status(400).json({ error: 'Please specify the village address or landmark.' });
      return;
    }
    if (description.length < 10) {
      res.status(400).json({ error: 'Please describe the issue in at least 10 characters.' });
      return;
    }

    const finalSubject =
      subject.length >= 4
        ? subject
        : `${category} issue at ${location.slice(0, 60)}`;

    db.counters.complaintSeq += 1;
    const referenceId = `CMP-2026-${db.counters.complaintSeq}`;
    const now = new Date().toISOString();

    const complaint: ComplaintRecord = {
      id: `cmp-${crypto.randomUUID().slice(0, 8)}`,
      referenceId,
      citizenId: citizen.id,
      citizenName,
      citizenPhone: isValidPhone(citizenPhone) ? citizenPhone : citizen.phone,
      ward,
      category,
      location,
      subject: finalSubject,
      description,
      status: 'Submitted',
      adminRemarks: 'Recorded in demo portal queue for review (not sent to an official government department).',
      isDemo: true,
      submittedAt: now,
      updatedAt: now,
    };

    db.complaints.unshift(complaint);
    await store.save();

    res.status(201).json({ complaint });
  });

  // Admin Auth Status & First-Run Bootstrap
  app.get('/api/auth/admin-status', (_req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.json({ mode: 'env' });
      return;
    }
    const db = store.getData();
    if (db.adminCredentialHash) {
      res.json({ mode: 'claimed' });
      return;
    }
    res.json({ mode: 'setup' });
  });

  app.post('/api/auth/admin/setup', async (req, res) => {
    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      res.status(403).json({
        error: 'Admin passcode is managed via server environment configuration.',
      });
      return;
    }

    const db = store.getData();
    if (db.adminCredentialHash) {
      res.status(403).json({
        error: 'Administrator password has already been claimed. Please use Admin Login.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 100) {
      res.status(400).json({
        error: 'Administrator password must be between 8 and 100 characters.',
      });
      return;
    }

    db.adminCredentialHash = hashPassword(password);
    await store.save();

    const token = createSessionToken('admin', 'panchayat-admin');
    res.status(201).json({ token });
  });

  app.post('/api/auth/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Administrator passcode is required.' });
      return;
    }

    const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPasscode.length > 0) {
      if (!safeCompareStrings(password, envPasscode)) {
        res.status(401).json({ error: 'Invalid administrator passcode.' });
        return;
      }
      const token = createSessionToken('admin', 'panchayat-admin');
      res.json({ token });
      return;
    }

    const db = store.getData();
    if (!db.adminCredentialHash) {
      res.status(400).json({
        error: 'Administrator password has not been set up yet. Complete first-run setup first.',
      });
      return;
    }

    if (!verifyPassword(password, db.adminCredentialHash)) {
      res.status(401).json({ error: 'Invalid administrator password.' });
      return;
    }

    const token = createSessionToken('admin', 'panchayat-admin');
    res.json({ token });
  });

  // Admin Dashboard Data & Mutations
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const db = store.getData();
    const safeCitizens = db.citizens.map((c) => store.sanitizeCitizen(c));

    const stats = {
      totalCitizens: db.citizens.length,
      totalApplications: db.applications.length,
      pendingApplications: db.applications.filter(
        (a) => a.status === 'Pending' || a.status === 'Under Review'
      ).length,
      approvedApplications: db.applications.filter((a) => a.status === 'Approved').length,
      rejectedApplications: db.applications.filter((a) => a.status === 'Rejected').length,
      totalComplaints: db.complaints.length,
      openComplaints: db.complaints.filter(
        (c) => c.status === 'Submitted' || c.status === 'In Review' || c.status === 'In Progress'
      ).length,
      resolvedComplaints: db.complaints.filter(
        (c) => c.status === 'Resolved' || c.status === 'Closed'
      ).length,
      totalNotices: db.notices.length,
    };

    res.json({
      stats,
      citizens: safeCitizens,
      applications: db.applications,
      complaints: db.complaints,
      notices: db.notices,
    });
  });

  app.patch('/api/admin/applications/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const status = req.body?.status as ApplicationStatus;
    const adminRemarks = cleanStr(req.body?.adminRemarks, 400);

    if (!APPLICATION_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid application status.' });
      return;
    }

    const db = store.getData();
    const appRecord = db.applications.find((a) => a.id === id);
    if (!appRecord) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    appRecord.status = status;
    if (adminRemarks) {
      appRecord.adminRemarks = adminRemarks;
    }
    appRecord.updatedAt = new Date().toISOString();
    await store.save();

    res.json({ application: appRecord });
  });

  app.patch('/api/admin/complaints/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const status = req.body?.status as ComplaintStatus;
    const adminRemarks = cleanStr(req.body?.adminRemarks, 400);

    if (!COMPLAINT_STATUSES.includes(status)) {
      res.status(400).json({ error: 'Invalid complaint status.' });
      return;
    }

    const db = store.getData();
    const complaint = db.complaints.find((c) => c.id === id);
    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found.' });
      return;
    }

    complaint.status = status;
    if (adminRemarks) {
      complaint.adminRemarks = adminRemarks;
    }
    complaint.updatedAt = new Date().toISOString();
    await store.save();

    res.json({ complaint });
  });

  app.post('/api/admin/notices', requireAdmin, async (req, res) => {
    const title = cleanStr(req.body?.title, 180);
    const category = req.body?.category as NoticeCategory;
    const date = cleanStr(req.body?.date, 25);
    const meetingTime = cleanStr(req.body?.meetingTime, 60);
    const venue = cleanStr(req.body?.venue, 140);
    const summary = cleanStr(req.body?.summary, 800);
    const isImportant = Boolean(req.body?.isImportant);

    if (title.length < 5) {
      res.status(400).json({ error: 'Notice title must be at least 5 characters.' });
      return;
    }
    if (!NOTICE_CATEGORIES.includes(category)) {
      res.status(400).json({ error: 'Select a valid notice category.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ error: 'Date must be in YYYY-MM-DD format.' });
      return;
    }
    if (summary.length < 10) {
      res.status(400).json({ error: 'Summary must be at least 10 characters.' });
      return;
    }

    const db = store.getData();
    const notice: NoticeRecord = {
      id: `not-${crypto.randomUUID().slice(0, 8)}`,
      title,
      category,
      date,
      meetingTime: meetingTime || undefined,
      venue: venue || undefined,
      summary,
      isImportant,
      publishedBy: 'Sundarpur Panchayat Admin (Demo)',
      createdAt: new Date().toISOString(),
    };

    db.notices.unshift(notice);
    await store.save();

    res.status(201).json({ notice });
  });

  app.delete('/api/admin/notices/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const db = store.getData();
    const before = db.notices.length;
    db.notices = db.notices.filter((n) => n.id !== id);
    if (db.notices.length === before) {
      res.status(404).json({ error: 'Notice not found.' });
      return;
    }
    await store.save();
    res.json({ deleted: true });
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Digital Gram Panchayat Portal running on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
