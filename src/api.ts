import type {
  AdminDashboardResponse,
  ApplicationStatus,
  CertificateApplication,
  CertificateType,
  ComplaintCategory,
  ComplaintRecord,
  ComplaintStatus,
  NoticeCategory,
  NoticeRecord,
  PublicOverviewResponse,
  SafeCitizen,
  TrackResult,
} from './types';

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string'
        ? data.error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  getOverview: () => requestJson<PublicOverviewResponse>('/api/public/overview'),

  trackReference: (referenceId: string, phone: string) =>
    requestJson<TrackResult>('/api/track', {
      method: 'POST',
      body: JSON.stringify({ referenceId, phone }),
    }),

  submitPublicApplication: (
    payload: {
      certificateType: CertificateType;
      applicantName: string;
      applicantPhone: string;
      applicantAddress: string;
      ward: number;
      details: Record<string, string>;
    },
    token?: string | null
  ) =>
    requestJson<{ application: CertificateApplication }>(
      '/api/public/applications',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  submitPublicComplaint: (
    payload: {
      citizenName: string;
      citizenPhone: string;
      category: ComplaintCategory;
      ward: number;
      location: string;
      subject: string;
      description: string;
    },
    token?: string | null
  ) =>
    requestJson<{ complaint: ComplaintRecord }>(
      '/api/public/complaints',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  registerCitizen: (payload: {
    fullName: string;
    email: string;
    phone: string;
    ward: number;
    address: string;
    aadhaarLast4?: string;
    password: string;
  }) =>
    requestJson<{ token: string; citizen: SafeCitizen }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  loginCitizen: (identifier: string, password: string) =>
    requestJson<{ token: string; citizen: SafeCitizen }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),

  getCitizenProfile: (token: string) =>
    requestJson<{ citizen: SafeCitizen }>('/api/citizen/me', {}, token),

  updateCitizenProfile: (
    token: string,
    payload: { fullName: string; phone: string; ward: number; address: string }
  ) =>
    requestJson<{ citizen: SafeCitizen }>(
      '/api/citizen/me',
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
      token
    ),

  getCitizenApplications: (token: string) =>
    requestJson<{ applications: CertificateApplication[] }>(
      '/api/citizen/applications',
      {},
      token
    ),

  getCitizenComplaints: (token: string) =>
    requestJson<{ complaints: ComplaintRecord[] }>(
      '/api/citizen/complaints',
      {},
      token
    ),

  getAdminStatus: () =>
    requestJson<{ mode: 'env' | 'claimed' | 'setup' }>('/api/auth/admin-status'),

  setupAdminPassword: (password: string) =>
    requestJson<{ token: string }>('/api/auth/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  loginAdmin: (password: string) =>
    requestJson<{ token: string }>('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),

  getAdminDashboard: (token: string) =>
    requestJson<AdminDashboardResponse>('/api/admin/dashboard', {}, token),

  updateApplicationStatus: (
    token: string,
    id: string,
    status: ApplicationStatus,
    adminRemarks: string
  ) =>
    requestJson<{ application: CertificateApplication }>(
      `/api/admin/applications/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, adminRemarks }),
      },
      token
    ),

  updateComplaintStatus: (
    token: string,
    id: string,
    status: ComplaintStatus,
    adminRemarks: string
  ) =>
    requestJson<{ complaint: ComplaintRecord }>(
      `/api/admin/complaints/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, adminRemarks }),
      },
      token
    ),

  createNotice: (
    token: string,
    payload: {
      title: string;
      category: NoticeCategory;
      date: string;
      meetingTime?: string;
      venue?: string;
      summary: string;
      isImportant: boolean;
    }
  ) =>
    requestJson<{ notice: NoticeRecord }>(
      '/api/admin/notices',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  deleteNotice: (token: string, id: string) =>
    requestJson<{ deleted: boolean }>(
      `/api/admin/notices/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),
};
