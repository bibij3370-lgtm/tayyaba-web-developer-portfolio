import crypto from 'node:crypto';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(keyHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function signSessionToken(rawToken: string, secret: string): string {
  const signature = crypto
    .createHmac('sha256', secret)
    .update(rawToken)
    .digest('hex');
  return `${rawToken}.${signature}`;
}

export function verifySignedSessionToken(
  signedToken: string,
  secret: string
): string | null {
  const dotIndex = signedToken.lastIndexOf('.');
  if (dotIndex <= 0) return null;
  const rawToken = signedToken.slice(0, dotIndex);
  const providedSig = signedToken.slice(dotIndex + 1);
  if (!rawToken || !/^[0-9a-f]{64}$/i.test(providedSig)) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(rawToken)
    .digest('hex');

  const bufProvided = Buffer.from(providedSig, 'hex');
  const bufExpected = Buffer.from(expectedSig, 'hex');
  if (bufProvided.length !== bufExpected.length) return null;
  if (!crypto.timingSafeEqual(bufProvided, bufExpected)) return null;

  return rawToken;
}

export function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function parseCookieHeader(
  cookieHeader: string | undefined
): Record<string, string> {
  if (!cookieHeader) return {};
  const cookies: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const val = part.slice(eqIndex + 1).trim();
    if (key) {
      try {
        cookies[key] = decodeURIComponent(val);
      } catch {
        cookies[key] = val;
      }
    }
  }
  return cookies;
}

export class LoginRateLimiter {
  private readonly maxAttempts: number;
  private readonly windowMs: number;
  private readonly attempts = new Map<
    string,
    { count: number; firstAttemptAt: number; blockedUntil: number }
  >();

  constructor(maxAttempts = 5, windowMs = 15 * 60 * 1000) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
  }

  check(key: string, now = Date.now()): {
    allowed: boolean;
    retryAfterSeconds: number;
    remaining: number;
  } {
    const entry = this.attempts.get(key);
    if (!entry) {
      return { allowed: true, retryAfterSeconds: 0, remaining: this.maxAttempts };
    }

    if (entry.blockedUntil > now) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((entry.blockedUntil - now) / 1000),
        remaining: 0,
      };
    }

    if (now - entry.firstAttemptAt > this.windowMs) {
      this.attempts.delete(key);
      return { allowed: true, retryAfterSeconds: 0, remaining: this.maxAttempts };
    }

    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, this.maxAttempts - entry.count),
    };
  }

  recordFailure(key: string, now = Date.now()): {
    blocked: boolean;
    retryAfterSeconds: number;
  } {
    const entry = this.attempts.get(key);
    if (!entry || now - entry.firstAttemptAt > this.windowMs) {
      this.attempts.set(key, {
        count: 1,
        firstAttemptAt: now,
        blockedUntil: 0,
      });
      return { blocked: false, retryAfterSeconds: 0 };
    }

    const nextCount = entry.count + 1;
    if (nextCount >= this.maxAttempts) {
      const blockedUntil = now + this.windowMs;
      this.attempts.set(key, {
        count: nextCount,
        firstAttemptAt: entry.firstAttemptAt,
        blockedUntil,
      });
      return {
        blocked: true,
        retryAfterSeconds: Math.ceil(this.windowMs / 1000),
      };
    }

    this.attempts.set(key, {
      ...entry,
      count: nextCount,
    });
    return { blocked: false, retryAfterSeconds: 0 };
  }

  reset(key: string): void {
    this.attempts.delete(key);
  }
}

export function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 100);
}

export function sanitizeUrl(raw: string, allowRelativeAsset = false): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (allowRelativeAsset && trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  if (allowRelativeAsset && trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export interface ProjectPayloadInput {
  title?: unknown;
  slug?: unknown;
  description?: unknown;
  overview?: unknown;
  image_url?: unknown;
  live_url?: unknown;
  category?: unknown;
  technologies?: unknown;
  status?: unknown;
  featured?: unknown;
  display_order?: unknown;
}

export interface ValidatedProjectPayload {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image_url: string;
  live_url: string;
  category: string;
  technologies: string[];
  status: 'Published' | 'Draft';
  featured: boolean;
  display_order: number;
}

export function validateProjectPayload(input: ProjectPayloadInput): {
  valid: boolean;
  errors: Record<string, string>;
  data?: ValidatedProjectPayload;
} {
  const errors: Record<string, string> = {};

  const title = typeof input.title === 'string' ? input.title.trim() : '';
  if (title.length < 2 || title.length > 120) {
    errors.title = 'Project title must be between 2 and 120 characters.';
  }

  const rawSlug =
    typeof input.slug === 'string' && input.slug.trim()
      ? input.slug
      : title;
  const slug = normalizeSlug(rawSlug);
  if (slug.length < 2) {
    errors.slug = 'Project slug must contain at least 2 alphanumeric characters.';
  }

  const description =
    typeof input.description === 'string' ? input.description.trim() : '';
  if (description.length < 10 || description.length > 600) {
    errors.description =
      'Project description must be between 10 and 600 characters.';
  }

  const overview =
    typeof input.overview === 'string' && input.overview.trim()
      ? input.overview.trim().slice(0, 1500)
      : description;

  const rawImageUrl =
    typeof input.image_url === 'string' ? input.image_url.trim() : '';
  const image_url = rawImageUrl ? sanitizeUrl(rawImageUrl, true) : '';
  if (rawImageUrl && !image_url) {
    errors.image_url =
      'Image URL must start with https://, http://, or /src/assets/.';
  }

  const rawLiveUrl =
    typeof input.live_url === 'string' ? input.live_url.trim() : '';
  const live_url = rawLiveUrl ? sanitizeUrl(rawLiveUrl, false) : '';
  if (rawLiveUrl && !live_url) {
    errors.live_url = 'Live website URL must be a valid https:// or http:// URL.';
  }

  const category =
    typeof input.category === 'string' ? input.category.trim() : '';
  if (category.length < 2 || category.length > 60) {
    errors.category = 'Project category must be between 2 and 60 characters.';
  }

  let technologies: string[] = [];
  if (Array.isArray(input.technologies)) {
    technologies = input.technologies
      .map((item) => (typeof item === 'string' ? item.trim() : ''))
      .filter(Boolean)
      .slice(0, 12);
  } else if (typeof input.technologies === 'string') {
    technologies = input.technologies
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 12);
  }
  if (technologies.length === 0) {
    errors.technologies = 'Please specify at least one technology.';
  }

  const status =
    input.status === 'Published' || input.status === 'Draft'
      ? input.status
      : 'Draft';

  const featured = Boolean(input.featured);

  const parsedOrder = Number(input.display_order);
  const display_order =
    Number.isFinite(parsedOrder) && parsedOrder >= 0
      ? Math.min(9999, Math.floor(parsedOrder))
      : 1;

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      title,
      slug,
      description,
      overview,
      image_url,
      live_url,
      category,
      technologies,
      status,
      featured,
      display_order,
    },
  };
}

export function parseUserAgent(uaRaw: string | undefined): {
  isBot: boolean;
  deviceType: 'Desktop' | 'Mobile' | 'Tablet';
  browser: string;
} {
  const ua = (uaRaw || '').toLowerCase();

  const botPattern =
    /(googlebot|bingbot|yandexbot|baiduspider|duckduckbot|slurp|semrushbot|ahrefsbot|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|curl\/|wget\/|python-requests|scrapy|uptime)/i;
  const isBot = botPattern.test(ua);

  let deviceType: 'Desktop' | 'Mobile' | 'Tablet' = 'Desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    deviceType = 'Tablet';
  } else if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry/i.test(ua)) {
    deviceType = 'Mobile';
  }

  let browser = 'Other';
  if (ua.includes('edg/')) {
    browser = 'Edge';
  } else if (ua.includes('opr/') || ua.includes('opera')) {
    browser = 'Opera';
  } else if (ua.includes('chrome/') || ua.includes('chromium') || ua.includes('crios')) {
    browser = 'Chrome';
  } else if (ua.includes('firefox/') || ua.includes('fxios')) {
    browser = 'Firefox';
  } else if (ua.includes('safari/')) {
    browser = 'Safari';
  }

  return { isBot, deviceType, browser };
}

export function normalizeReferrer(raw: string | undefined, siteHost?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return 'Direct';
  try {
    const parsed = new URL(trimmed);
    if (siteHost && parsed.host === siteHost) {
      return 'Internal';
    }
    return parsed.hostname.replace(/^www\./, '') || 'Direct';
  } catch {
    return 'Direct';
  }
}

export function deriveAnonymousVisitorId(
  ip: string,
  userAgent: string,
  salt: string,
  dateKey = new Date().toISOString().slice(0, 10)
): string {
  return crypto
    .createHmac('sha256', salt)
    .update(`${dateKey}|${ip}|${userAgent}`)
    .digest('hex')
    .slice(0, 20);
}
