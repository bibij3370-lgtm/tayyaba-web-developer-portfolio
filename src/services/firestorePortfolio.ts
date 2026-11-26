import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { INITIAL_PROJECTS_SEED } from '../../server/seedData';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { AccentTone, PortfolioProject, ProjectStatus } from '../types/portfolio';
import type { AdminVisitorsResponse, ProjectUpsertInput } from '../admin/api';

const BOOTSTRAPPED_ADMIN_EMAILS = new Set([
  'bibij3370@gmail.com',
  'tk304105@gmail.com',
]);

const BOT_UA_REGEX =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|linkedinbot|curl\/|wget\/|python-requests/i;

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return new Date().toISOString();
}

function normalizeSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
  return cleaned.length >= 2 ? cleaned : 'project-item';
}

function sanitizeUrlField(raw: string, allowLocalAssets: boolean): string {
  const trimmed = (raw || '').trim().slice(0, 500);
  if (!trimmed) return '';
  if (allowLocalAssets && (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/'))) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 500);
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeProjectFields(input: ProjectUpsertInput, ownerUid: string) {
  const title = (input.title || '').trim().slice(0, 120);
  const slug = normalizeSlug(input.slug || title);
  const description = (input.description || '').trim().slice(0, 1000);
  const overview = (input.overview || description).trim().slice(0, 2000);
  const image_url = sanitizeUrlField(input.image_url, true);
  const live_url = sanitizeUrlField(input.live_url, false);
  const category = (input.category || '').trim().slice(0, 80);
  const technologies = (input.technologies || [])
    .map((t) => t.trim().slice(0, 60))
    .filter(Boolean)
    .slice(0, 12);
  const status: ProjectStatus = input.status === 'Draft' ? 'Draft' : 'Published';
  const featured = Boolean(input.featured);
  const display_order = Math.min(9999, Math.max(0, Math.floor(Number(input.display_order) || 1)));

  return {
    title,
    slug,
    description,
    overview,
    image_url,
    live_url,
    category,
    technologies: technologies.length > 0 ? technologies : ['Web Development'],
    status,
    featured,
    display_order,
    mockup_variant: 'business',
    accent_tone: 'olive' as AccentTone,
    is_demo: false,
    ownerUid: ownerUid.slice(0, 128),
  };
}

function mapDocToPortfolioProject(
  id: string,
  data: Record<string, unknown>
): PortfolioProject {
  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    slug: typeof data.slug === 'string' ? data.slug : '',
    description: typeof data.description === 'string' ? data.description : '',
    overview: typeof data.overview === 'string' ? data.overview : '',
    image_url: typeof data.image_url === 'string' ? data.image_url : '',
    live_url: typeof data.live_url === 'string' ? data.live_url : '',
    category: typeof data.category === 'string' ? data.category : '',
    technologies: Array.isArray(data.technologies)
      ? data.technologies.filter((t): t is string => typeof t === 'string')
      : [],
    status: data.status === 'Draft' ? 'Draft' : 'Published',
    featured: Boolean(data.featured),
    display_order:
      typeof data.display_order === 'number' ? data.display_order : 0,
    mockup_variant:
      typeof data.mockup_variant === 'string' ? data.mockup_variant : 'business',
    accent_tone:
      data.accent_tone === 'charcoal' ||
      data.accent_tone === 'sand' ||
      data.accent_tone === 'stone'
        ? data.accent_tone
        : 'olive',
    is_demo: Boolean(data.is_demo),
    ownerUid: typeof data.ownerUid === 'string' ? data.ownerUid : undefined,
    created_at: timestampToIso(data.createdAt),
    updated_at: timestampToIso(data.updatedAt),
  };
}

function getFallbackSeedProjects(): PortfolioProject[] {
  const nowIso = new Date().toISOString();
  return INITIAL_PROJECTS_SEED.map((item, idx) => ({
    id: `project-${String(idx + 1).padStart(2, '0')}`,
    ...item,
    created_at: nowIso,
    updated_at: nowIso,
  }));
}

export async function verifyAdminAuthorization(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  const email = (user.email || '').trim().toLowerCase();
  if (BOOTSTRAPPED_ADMIN_EMAILS.has(email)) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `admins/${user.uid}`);
  }
}

export async function ensureAdminProfileAndSeedProjects(user: User): Promise<void> {
  const email = (user.email || '').trim().toLowerCase();
  if (BOOTSTRAPPED_ADMIN_EMAILS.has(email)) {
    const adminRef = doc(db, 'admins', user.uid);
    try {
      const adminSnap = await getDoc(adminRef);
      if (!adminSnap.exists()) {
        await setDoc(adminRef, {
          email: email.slice(0, 160),
          role: 'admin',
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `admins/${user.uid}`);
    }
  }

  const metaRef = doc(db, 'meta', 'catalog');
  try {
    const metaSnap = await getDoc(metaRef);
    if (!metaSnap.exists()) {
      const batch = writeBatch(db);
      INITIAL_PROJECTS_SEED.forEach((item, idx) => {
        const docId = `project-${String(idx + 1).padStart(2, '0')}`;
        const projRef = doc(db, 'projects', docId);
        batch.set(projRef, {
          title: item.title.slice(0, 120),
          slug: normalizeSlug(item.slug),
          description: item.description.slice(0, 1000),
          overview: item.overview.slice(0, 2000),
          image_url: item.image_url.slice(0, 500),
          live_url: item.live_url.slice(0, 500),
          category: item.category.slice(0, 80),
          technologies: item.technologies.slice(0, 12),
          status: item.status,
          featured: item.featured,
          display_order: item.display_order,
          mockup_variant: item.mockup_variant.slice(0, 40),
          accent_tone: item.accent_tone,
          is_demo: item.is_demo,
          ownerUid: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      batch.set(metaRef, {
        initialized: true,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'meta/catalog');
  }
}

export function subscribePublishedProjects(
  onData: (projects: PortfolioProject[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'projects';
  const q = query(collection(db, path), where('status', '==', 'Published'));

  return onSnapshot(
    q,
    async (snapshot) => {
      if (snapshot.empty) {
        try {
          const metaSnap = await getDoc(doc(db, 'meta', 'catalog'));
          if (!metaSnap.exists()) {
            onData(getFallbackSeedProjects());
            return;
          }
        } catch {
          onData(getFallbackSeedProjects());
          return;
        }
      }
      const items = snapshot.docs
        .map((d) => mapDocToPortfolioProject(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.display_order - b.display_order || String(a.id).localeCompare(String(b.id)));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeAdminProjects(
  onData: (projects: PortfolioProject[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'projects';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapDocToPortfolioProject(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => a.display_order - b.display_order || String(a.id).localeCompare(String(b.id)));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createFirestoreProject(
  input: ProjectUpsertInput,
  ownerUid: string
): Promise<string> {
  const id = `proj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `projects/${id}`;
  const clean = sanitizeProjectFields(input, ownerUid);
  try {
    await setDoc(doc(db, 'projects', id), {
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirestoreProject(
  id: string | number,
  input: ProjectUpsertInput,
  existingProject: PortfolioProject,
  fallbackOwnerUid: string
): Promise<void> {
  const docId = String(id);
  const path = `projects/${docId}`;
  const clean = sanitizeProjectFields(
    input,
    existingProject.ownerUid || fallbackOwnerUid
  );
  try {
    await updateDoc(doc(db, 'projects', docId), {
      title: clean.title,
      slug: clean.slug,
      description: clean.description,
      overview: clean.overview,
      image_url: clean.image_url,
      live_url: clean.live_url,
      category: clean.category,
      technologies: clean.technologies,
      status: clean.status,
      featured: clean.featured,
      display_order: clean.display_order,
      mockup_variant: existingProject.mockup_variant || clean.mockup_variant,
      accent_tone: existingProject.accent_tone || clean.accent_tone,
      is_demo: Boolean(existingProject.is_demo),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleFirestoreFeatured(
  id: string | number,
  featured: boolean
): Promise<void> {
  const docId = String(id);
  const path = `projects/${docId}`;
  try {
    await updateDoc(doc(db, 'projects', docId), {
      featured: Boolean(featured),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreProject(id: string | number): Promise<void> {
  const docId = String(id);
  const path = `projects/${docId}`;
  try {
    await deleteDoc(doc(db, 'projects', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Public Visitor Analytics ---

function detectDeviceType(ua: string): 'Desktop' | 'Mobile' | 'Tablet' {
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    return 'Tablet';
  }
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'Mobile';
  }
  return 'Desktop';
}

function detectBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return 'Edge';
  if (/opr\//i.test(ua) || /opera/i.test(ua)) return 'Opera';
  if (/chrome|crios/i.test(ua)) return 'Chrome';
  if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) return 'Safari';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  return 'Other';
}

function normalizeClientReferrer(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return 'Direct';
  try {
    const parsed = new URL(trimmed);
    if (
      typeof window !== 'undefined' &&
      parsed.hostname === window.location.hostname
    ) {
      return 'Direct';
    }
    return parsed.hostname.slice(0, 120) || 'Direct';
  } catch {
    return 'Direct';
  }
}

function getCoarseRegion(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && tz.includes('/')) {
      return tz.replace(/_/g, ' ').slice(0, 60);
    }
    return tz ? tz.slice(0, 60) : 'Not Disclosed';
  } catch {
    return 'Not Disclosed';
  }
}

export async function recordPublicVisitToFirestore(
  pagePath: string,
  sessionId: string
): Promise<void> {
  if (typeof navigator === 'undefined') return;
  const ua = navigator.userAgent || '';
  if (BOT_UA_REGEX.test(ua)) return;

  const cleanPath = (pagePath || '/').trim().slice(0, 120) || '/';
  if (cleanPath.toLowerCase().startsWith('/admin')) return;

  const safeSessionId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  if (safeSessionId.length < 8) return;

  const visitId = `vis-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `visitor_analytics/${visitId}`;

  try {
    await setDoc(doc(db, 'visitor_analytics', visitId), {
      pagePath: cleanPath,
      referrer: normalizeClientReferrer(
        typeof document !== 'undefined' ? document.referrer : ''
      ),
      deviceType: detectDeviceType(ua),
      browser: detectBrowser(ua).slice(0, 40),
      country: getCoarseRegion(),
      sessionId: safeSessionId,
      visitedAt: serverTimestamp(),
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('Missing or insufficient permissions')
    ) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export interface RawVisitorEvent {
  id: string;
  pagePath: string;
  referrer: string;
  deviceType: string;
  browser: string;
  country: string;
  sessionId: string;
  visitedAt: string;
}

export function subscribeVisitorEvents(
  onData: (events: RawVisitorEvent[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'visitor_analytics';
  const q = query(
    collection(db, path),
    orderBy('visitedAt', 'desc'),
    limit(1000)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: RawVisitorEvent[] = snapshot.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          id: d.id,
          pagePath: typeof data.pagePath === 'string' ? data.pagePath : '/',
          referrer: typeof data.referrer === 'string' ? data.referrer : 'Direct',
          deviceType:
            typeof data.deviceType === 'string' ? data.deviceType : 'Desktop',
          browser: typeof data.browser === 'string' ? data.browser : 'Other',
          country:
            typeof data.country === 'string' ? data.country : 'Not Disclosed',
          sessionId: typeof data.sessionId === 'string' ? data.sessionId : d.id,
          visitedAt: timestampToIso(data.visitedAt),
        };
      });
      onData(rows);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

function getRangeCutoff(range: 'today' | '7d' | '30d' | '90d', now = new Date()): number {
  const start = new Date(now);
  if (range === 'today') {
    start.setUTCHours(0, 0, 0, 0);
  } else if (range === '7d') {
    start.setUTCDate(start.getUTCDate() - 6);
    start.setUTCHours(0, 0, 0, 0);
  } else if (range === '30d') {
    start.setUTCDate(start.getUTCDate() - 29);
    start.setUTCHours(0, 0, 0, 0);
  } else {
    start.setUTCDate(start.getUTCDate() - 89);
    start.setUTCHours(0, 0, 0, 0);
  }
  return start.getTime();
}

function getIsoWeekLabel(d: Date): string {
  const temp = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function aggregateVisitorAnalytics(
  events: RawVisitorEvent[],
  params: {
    range: 'today' | '7d' | '30d' | '90d';
    granularity: 'daily' | 'weekly' | 'monthly';
    q: string;
    dateFilter: 'all' | 'today' | '7d' | '30d';
    page: number;
    pageSize: number;
  }
): AdminVisitorsResponse {
  const now = new Date();
  const todayCutoff = getRangeCutoff('today', now);
  const weekCutoff = getRangeCutoff('7d', now);
  const monthCutoff = getRangeCutoff('30d', now);
  const rangeCutoff = getRangeCutoff(params.range, now);

  const allSessions = new Set<string>();
  const todaySessions = new Set<string>();
  const weekSessions = new Set<string>();
  const monthSessions = new Set<string>();

  const parsed = events.map((ev) => ({
    ...ev,
    ts: new Date(ev.visitedAt).getTime() || 0,
  }));

  for (const ev of parsed) {
    allSessions.add(ev.sessionId);
    if (ev.ts >= todayCutoff) todaySessions.add(ev.sessionId);
    if (ev.ts >= weekCutoff) weekSessions.add(ev.sessionId);
    if (ev.ts >= monthCutoff) monthSessions.add(ev.sessionId);
  }

  const inRange = parsed.filter((ev) => ev.ts >= rangeCutoff);

  const bucketMap = new Map<
    string,
    { sessions: Set<string>; pageViews: number }
  >();

  for (const ev of inRange) {
    const d = new Date(ev.ts);
    let label = ev.visitedAt.slice(0, 10);
    if (params.range === 'today') {
      label = `${String(d.getUTCHours()).padStart(2, '0')}:00`;
    } else if (params.granularity === 'weekly') {
      label = getIsoWeekLabel(d);
    } else if (params.granularity === 'monthly') {
      label = ev.visitedAt.slice(0, 7);
    }
    const entry = bucketMap.get(label) || {
      sessions: new Set<string>(),
      pageViews: 0,
    };
    entry.sessions.add(ev.sessionId);
    entry.pageViews += 1;
    bucketMap.set(label, entry);
  }

  const series = Array.from(bucketMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, bucket]) => ({
      label,
      visitors: bucket.sessions.size,
      uniqueVisitors: bucket.sessions.size,
      pageViews: bucket.pageViews,
    }));

  const countMap = (extractor: (ev: RawVisitorEvent) => string, limitItems = 6) => {
    const m = new Map<string, number>();
    for (const ev of inRange) {
      const k = extractor(ev);
      m.set(k, (m.get(k) || 0) + 1);
    }
    return Array.from(m.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, limitItems)
      .map(([name, count]) => ({ name, count }));
  };

  const pageCounts = countMap((ev) => ev.pagePath, 8);
  const rangeTotal = inRange.length;
  const topPages = pageCounts.map((item) => ({
    pagePath: item.name,
    views: item.count,
    percentage:
      rangeTotal > 0 ? Math.round((item.count / rangeTotal) * 1000) / 10 : 0,
  }));

  const search = params.q.trim().toLowerCase();
  const filteredActivity = parsed.filter((ev) => {
    if (params.dateFilter === 'today' && ev.ts < todayCutoff) return false;
    if (params.dateFilter === '7d' && ev.ts < weekCutoff) return false;
    if (params.dateFilter === '30d' && ev.ts < monthCutoff) return false;
    if (search) {
      const hay = `${ev.pagePath} ${ev.referrer} ${ev.deviceType} ${ev.browser} ${ev.country}`.toLowerCase();
      if (!hay.includes(search)) return false;
    }
    return true;
  });

  const offset = (params.page - 1) * params.pageSize;
  const pagedActivity = filteredActivity
    .slice(offset, offset + params.pageSize)
    .map((ev, idx) => ({
      id: offset + idx + 1,
      pagePath: ev.pagePath,
      referrer: ev.referrer,
      deviceType: ev.deviceType,
      browser: ev.browser,
      country: ev.country,
      visitedAt: ev.visitedAt,
    }));

  return {
    summary: {
      totalVisitors: allSessions.size,
      uniqueVisitors: allSessions.size,
      todayVisitors: todaySessions.size,
      weekVisitors: weekSessions.size,
      monthVisitors: monthSessions.size,
      totalPageViews: events.length,
    },
    series,
    topPages,
    breakdowns: {
      devices: countMap((ev) => ev.deviceType, 6),
      browsers: countMap((ev) => ev.browser, 6),
      referrers: countMap((ev) => ev.referrer, 6),
      countries: countMap((ev) => ev.country, 6),
    },
    activity: pagedActivity,
    activityTotal: filteredActivity.length,
    page: params.page,
    pageSize: params.pageSize,
  };
}
