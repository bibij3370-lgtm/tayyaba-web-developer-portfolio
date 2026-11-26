import type { PortfolioProject, ProjectStatus } from '../types/portfolio';

// Session token lives strictly in memory (never localStorage or sessionStorage).
let inMemoryToken: string | null = null;

export function setAdminMemoryToken(token: string | null) {
  inMemoryToken = token;
}

export function getAdminMemoryToken(): string | null {
  return inMemoryToken;
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (inMemoryToken) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(
      typeof data.error === 'string'
        ? data.error
        : `Request failed (${response.status})`
    ) as Error & {
      status?: number;
      errors?: Record<string, string>;
      retryAfterSeconds?: number;
    };
    err.status = response.status;
    err.errors = data.errors;
    err.retryAfterSeconds = data.retryAfterSeconds;
    throw err;
  }

  return data as T;
}

// Public API
export async function fetchPublicProjects(): Promise<PortfolioProject[]> {
  const data = await apiRequest<{ projects: PortfolioProject[] }>('/api/projects');
  return data.projects;
}

export async function trackPublicPageVisit(
  pagePath: string,
  sessionId: string
): Promise<void> {
  try {
    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({
        pagePath,
        sessionId,
        referrer: typeof document !== 'undefined' ? document.referrer : '',
      }),
    });
  } catch {
    // Non-blocking analytics call
  }
}

// Auth API
export interface AuthStatusResponse {
  authenticated: boolean;
  email: string | null;
  needsSetup: boolean;
  suggestedEmail?: string;
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse> {
  return apiRequest<AuthStatusResponse>('/api/admin/auth/status');
}

export async function setupAdminAccount(
  email: string,
  password: string
): Promise<{ email: string; sessionToken: string }> {
  const res = await apiRequest<{ email: string; sessionToken: string }>(
    '/api/admin/auth/setup',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  );
  setAdminMemoryToken(res.sessionToken);
  return res;
}

export async function loginAdminAccount(
  email: string,
  password: string
): Promise<{ email: string; sessionToken: string }> {
  const res = await apiRequest<{ email: string; sessionToken: string }>(
    '/api/admin/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }
  );
  setAdminMemoryToken(res.sessionToken);
  return res;
}

export async function logoutAdminAccount(): Promise<void> {
  try {
    await apiRequest('/api/admin/auth/logout', { method: 'POST' });
  } finally {
    setAdminMemoryToken(null);
  }
}

// Admin Projects API
export interface AdminProjectsResponse {
  projects: PortfolioProject[];
  total: number;
  page: number;
  pageSize: number;
  summary: {
    total: number;
    published: number;
    draft: number;
  };
  categories: string[];
}

export interface ProjectUpsertInput {
  title: string;
  slug: string;
  description: string;
  overview?: string;
  image_url: string;
  live_url: string;
  category: string;
  technologies: string[];
  status: ProjectStatus;
  featured: boolean;
  display_order: number;
}

export async function fetchAdminProjects(params: {
  q?: string;
  category?: string;
  status?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}): Promise<AdminProjectsResponse> {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  if (params.category && params.category !== 'all') search.set('category', params.category);
  if (params.status && params.status !== 'all') search.set('status', params.status);
  if (params.sort) search.set('sort', params.sort);
  if (params.page) search.set('page', String(params.page));
  if (params.pageSize) search.set('pageSize', String(params.pageSize));
  return apiRequest<AdminProjectsResponse>(
    `/api/admin/projects?${search.toString()}`
  );
}

export async function createAdminProject(
  payload: ProjectUpsertInput
): Promise<PortfolioProject> {
  const res = await apiRequest<{ project: PortfolioProject }>(
    '/api/admin/projects',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return res.project;
}

export async function updateAdminProject(
  id: number,
  payload: ProjectUpsertInput
): Promise<PortfolioProject> {
  const res = await apiRequest<{ project: PortfolioProject }>(
    `/api/admin/projects/${id}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    }
  );
  return res.project;
}

export async function toggleAdminProjectFeatured(
  id: number,
  featured: boolean
): Promise<PortfolioProject> {
  const res = await apiRequest<{ project: PortfolioProject }>(
    `/api/admin/projects/${id}/featured`,
    {
      method: 'PATCH',
      body: JSON.stringify({ featured }),
    }
  );
  return res.project;
}

export async function deleteAdminProject(id: number): Promise<void> {
  await apiRequest(`/api/admin/projects/${id}`, { method: 'DELETE' });
}

// Admin Visitors API
export interface AdminVisitorsResponse {
  summary: {
    totalVisitors: number;
    uniqueVisitors: number;
    todayVisitors: number;
    weekVisitors: number;
    monthVisitors: number;
    totalPageViews: number;
  };
  series: Array<{
    label: string;
    visitors: number;
    uniqueVisitors: number;
    pageViews: number;
  }>;
  topPages: Array<{
    pagePath: string;
    views: number;
    percentage: number;
  }>;
  breakdowns: {
    devices: Array<{ name: string; count: number }>;
    browsers: Array<{ name: string; count: number }>;
    referrers: Array<{ name: string; count: number }>;
    countries: Array<{ name: string; count: number }>;
  };
  activity: Array<{
    id: number;
    pagePath: string;
    referrer: string;
    deviceType: string;
    browser: string;
    country: string;
    visitedAt: string;
  }>;
  activityTotal: number;
  page: number;
  pageSize: number;
}

export async function fetchAdminVisitors(params: {
  range: 'today' | '7d' | '30d' | '90d';
  granularity: 'daily' | 'weekly' | 'monthly';
  q?: string;
  dateFilter?: 'all' | 'today' | '7d' | '30d';
  page?: number;
  pageSize?: number;
}): Promise<AdminVisitorsResponse> {
  const search = new URLSearchParams();
  search.set('range', params.range);
  search.set('granularity', params.granularity);
  if (params.q) search.set('q', params.q);
  if (params.dateFilter && params.dateFilter !== 'all') {
    search.set('dateFilter', params.dateFilter);
  }
  if (params.page) search.set('page', String(params.page));
  if (params.pageSize) search.set('pageSize', String(params.pageSize));
  return apiRequest<AdminVisitorsResponse>(
    `/api/admin/visitors?${search.toString()}`
  );
}
