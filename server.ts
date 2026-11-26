import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { getDb, mapProjectRow, type DbProjectRow } from './server/db';
import {
  queryVisitorAnalytics,
  type ActivityDateFilter,
  type Granularity,
  type TimeRange,
} from './server/analyticsQuery';
import {
  deriveAnonymousVisitorId,
  hashPassword,
  hashToken,
  LoginRateLimiter,
  normalizeReferrer,
  parseCookieHeader,
  parseUserAgent,
  signSessionToken,
  timingSafeStringEqual,
  validateProjectPayload,
  verifyPassword,
  verifySignedSessionToken,
} from './server/security';

const PORT = Number(process.env.PORT) || 3000;
const SESSION_COOKIE_NAME = 'tayyaba_admin_session';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');
const ANALYTICS_SALT =
  process.env.ANALYTICS_SALT || crypto.randomBytes(16).toString('hex');

const db = getDb();
const loginLimiter = new LoginRateLimiter(5, 15 * 60 * 1000);

interface AdminRequest extends Request {
  adminEmail?: string;
  sessionRawToken?: string;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function buildCookieString(tokenValue: string, maxAgeSeconds: number, isSecureReq: boolean): string {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(tokenValue)}`,
    'HttpOnly',
    'Path=/',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isSecureReq) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts.join('; ');
}

function isRequestHttps(req: Request): boolean {
  return req.secure || req.headers['x-forwarded-proto'] === 'https';
}

function hasEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length > 0);
}

function getConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || 'tk304105@gmail.com').trim().toLowerCase();
}

function getAuthenticatedSession(req: Request): { email: string; rawToken: string } | null {
  const authHeader = req.headers.authorization;
  let signedToken: string | undefined;

  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    signedToken = authHeader.slice(7).trim();
  } else {
    const cookies = parseCookieHeader(req.headers.cookie);
    signedToken = cookies[SESSION_COOKIE_NAME];
  }

  if (!signedToken) return null;
  const rawToken = verifySignedSessionToken(signedToken, SESSION_SECRET);
  if (!rawToken) return null;

  const tokenHash = hashToken(rawToken);
  const nowMs = Date.now();
  const row = db
    .prepare('SELECT email, expires_at FROM admin_sessions WHERE token_hash = ?')
    .get(tokenHash) as { email: string; expires_at: number } | undefined;

  if (!row || row.expires_at <= nowMs) {
    if (row) {
      db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
    }
    return null;
  }

  return { email: row.email, rawToken };
}

function verifyCsrfProtection(req: Request, res: Response, next: NextFunction) {
  const hasBearer =
    typeof req.headers.authorization === 'string' &&
    req.headers.authorization.startsWith('Bearer ');
  if (hasBearer) {
    return next();
  }

  const xRequestedWith = req.headers['x-requested-with'];
  if (xRequestedWith === 'XMLHttpRequest') {
    return next();
  }

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        return next();
      }
    } catch {
      // fall through to 403
    }
  }

  return res.status(403).json({ error: 'CSRF check failed.' });
}

function requireAdminAuth(req: AdminRequest, res: Response, next: NextFunction) {
  const session = getAuthenticatedSession(req);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  req.adminEmail = session.email;
  req.sessionRawToken = session.rawToken;
  return next();
}

function createAdminSession(req: Request, res: Response, email: string): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const nowMs = Date.now();
  const expiresAt = nowMs + SESSION_TTL_MS;

  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(nowMs);
  db.prepare(
    'INSERT INTO admin_sessions (token_hash, email, expires_at, created_at) VALUES (?, ?, ?, ?)'
  ).run(tokenHash, email, expiresAt, new Date(nowMs).toISOString());

  const signedToken = signSessionToken(rawToken, SESSION_SECRET);
  res.setHeader(
    'Set-Cookie',
    buildCookieString(signedToken, Math.floor(SESSION_TTL_MS / 1000), isRequestHttps(req))
  );
  return signedToken;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Baseline security headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()'
    );
    if (req.path.startsWith('/admin') || req.path.startsWith('/api/admin')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    }
    next();
  });

  // =========================================================================
  // PUBLIC PORTFOLIO API
  // =========================================================================

  app.get('/api/projects', (_req, res) => {
    const rows = db
      .prepare(
        `
        SELECT *
        FROM projects
        WHERE status = 'Published'
        ORDER BY featured DESC, display_order ASC, id ASC
      `
      )
      .all() as DbProjectRow[];

    res.json({ projects: rows.map(mapProjectRow) });
  });

  app.post('/api/analytics/track', (req, res) => {
    const userAgent = req.headers['user-agent'];
    const { isBot, deviceType, browser } = parseUserAgent(userAgent);
    if (isBot) {
      return res.status(204).end();
    }

    const rawPath = typeof req.body?.pagePath === 'string' ? req.body.pagePath.trim() : '/';
    if (!rawPath || rawPath.startsWith('/admin') || rawPath.startsWith('/api')) {
      return res.status(204).end();
    }

    const safePagePath = rawPath.slice(0, 120);
    const rawSessionId =
      typeof req.body?.sessionId === 'string' && req.body.sessionId.trim()
        ? req.body.sessionId.trim().slice(0, 64)
        : crypto.randomUUID();
    const rawReferrer =
      typeof req.body?.referrer === 'string' ? req.body.referrer : '';
    const siteHost = (req.headers['x-forwarded-host'] as string) || req.headers.host;
    const referrer = normalizeReferrer(rawReferrer, siteHost);

    const countryHeader =
      (req.headers['cf-ipcountry'] as string) ||
      (req.headers['x-vercel-ip-country'] as string) ||
      (req.headers['x-appengine-country'] as string) ||
      '';
    const country =
      countryHeader && countryHeader.trim().length <= 8
        ? countryHeader.trim().toUpperCase()
        : 'Not Disclosed';

    const clientIp = getClientIp(req);
    const anonymousVisitorId = deriveAnonymousVisitorId(
      clientIp,
      userAgent || 'unknown',
      ANALYTICS_SALT
    );

    db.prepare(
      `
      INSERT INTO visitor_analytics (
        anonymous_visitor_id, session_id, page_path, referrer,
        device_type, browser, country, visited_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `
    ).run(
      anonymousVisitorId,
      rawSessionId,
      safePagePath,
      referrer,
      deviceType,
      browser,
      country,
      new Date().toISOString()
    );

    return res.status(201).json({ recorded: true });
  });

  // =========================================================================
  // ADMIN AUTHENTICATION API
  // =========================================================================

  app.get('/api/admin/auth/status', (req, res) => {
    const session = getAuthenticatedSession(req);
    const credRow = db
      .prepare('SELECT email FROM admin_credentials WHERE id = 1')
      .get() as { email: string } | undefined;

    const needsSetup = !hasEnvAdminConfigured() && !credRow;

    res.json({
      authenticated: Boolean(session),
      email: session?.email || null,
      needsSetup,
      suggestedEmail: needsSetup ? getConfiguredAdminEmail() : undefined,
    });
  });

  app.post('/api/admin/auth/setup', verifyCsrfProtection, (req, res) => {
    if (hasEnvAdminConfigured()) {
      return res.status(403).json({
        error: 'Admin credentials are configured via environment variables.',
      });
    }

    const existing = db
      .prepare('SELECT id FROM admin_credentials WHERE id = 1')
      .get();
    if (existing) {
      return res.status(403).json({
        error: 'Admin account has already been claimed. Please sign in.',
      });
    }

    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid admin email.' });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 8 characters long.' });
    }

    const passwordHash = hashPassword(password);
    try {
      db.prepare(
        'INSERT INTO admin_credentials (id, email, password_hash, created_at) VALUES (1, ?, ?, ?)'
      ).run(email, passwordHash, new Date().toISOString());
    } catch {
      return res.status(403).json({
        error: 'Admin account has already been claimed. Please sign in.',
      });
    }

    const sessionToken = createAdminSession(req, res, email);
    return res.status(201).json({ email, sessionToken });
  });

  app.post('/api/admin/auth/login', verifyCsrfProtection, (req, res) => {
    const clientIp = getClientIp(req);
    const rateState = loginLimiter.check(clientIp);
    if (!rateState.allowed) {
      res.setHeader('Retry-After', String(rateState.retryAfterSeconds));
      return res.status(429).json({
        error: `Too many failed login attempts. Try again in ${Math.ceil(
          rateState.retryAfterSeconds / 60
        )} minute(s).`,
        retryAfterSeconds: rateState.retryAfterSeconds,
      });
    }

    const email =
      typeof req.body?.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password =
      typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res
        .status(400)
        .json({ error: 'Email and password are required.' });
    }

    let valid = false;
    let verifiedEmail = email;

    if (hasEnvAdminConfigured()) {
      const envEmail = getConfiguredAdminEmail();
      const envPass = process.env.ADMIN_PASSWORD!.trim();
      const emailMatches = timingSafeStringEqual(email, envEmail);
      const passMatches = timingSafeStringEqual(password, envPass);
      valid = emailMatches && passMatches;
      verifiedEmail = envEmail;
    } else {
      const credRow = db
        .prepare('SELECT email, password_hash FROM admin_credentials WHERE id = 1')
        .get() as { email: string; password_hash: string } | undefined;
      if (!credRow) {
        return res.status(400).json({
          error: 'Admin account is not set up yet.',
          needsSetup: true,
        });
      }
      const emailMatches = timingSafeStringEqual(
        email,
        credRow.email.toLowerCase()
      );
      const passMatches = verifyPassword(password, credRow.password_hash);
      valid = emailMatches && passMatches;
      verifiedEmail = credRow.email;
    }

    if (!valid) {
      const failState = loginLimiter.recordFailure(clientIp);
      if (failState.blocked) {
        res.setHeader('Retry-After', String(failState.retryAfterSeconds));
        return res.status(429).json({
          error:
            'Too many failed login attempts. Account sign-in is temporarily locked.',
          retryAfterSeconds: failState.retryAfterSeconds,
        });
      }
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    loginLimiter.reset(clientIp);
    const sessionToken = createAdminSession(req, res, verifiedEmail);
    return res.json({ email: verifiedEmail, sessionToken });
  });

  app.post('/api/admin/auth/logout', verifyCsrfProtection, (req, res) => {
    const session = getAuthenticatedSession(req);
    if (session) {
      db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(
        hashToken(session.rawToken)
      );
    }
    res.setHeader(
      'Set-Cookie',
      buildCookieString('', 0, isRequestHttps(req))
    );
    return res.json({ loggedOut: true });
  });

  // =========================================================================
  // PROTECTED ADMIN PROJECTS API
  // =========================================================================

  app.get('/api/admin/projects', requireAdminAuth, (req, res) => {
    const search =
      typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
    const category =
      typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
    const status =
      typeof req.query.status === 'string' ? req.query.status.trim() : 'all';
    const sort =
      typeof req.query.sort === 'string' ? req.query.sort.trim() : 'order';
    const page = Math.max(1, Number(req.query.page) || 1);
    const pageSize = Math.min(50, Math.max(5, Number(req.query.pageSize) || 10));

    const whereClauses: string[] = [];
    const args: unknown[] = [];

    if (search) {
      whereClauses.push(
        `(LOWER(title) LIKE ? OR LOWER(slug) LIKE ? OR LOWER(category) LIKE ?)`
      );
      const pattern = `%${search}%`;
      args.push(pattern, pattern, pattern);
    }
    if (category && category !== 'all') {
      whereClauses.push('category = ?');
      args.push(category);
    }
    if (status === 'Published' || status === 'Draft') {
      whereClauses.push('status = ?');
      args.push(status);
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    let orderSql = 'ORDER BY display_order ASC, id ASC';
    if (sort === 'newest') {
      orderSql = 'ORDER BY updated_at DESC, id DESC';
    } else if (sort === 'oldest') {
      orderSql = 'ORDER BY created_at ASC, id ASC';
    }

    const countRow = db
      .prepare(`SELECT COUNT(*) AS count FROM projects ${whereSql}`)
      .get(...args) as { count: number };

    const offset = (page - 1) * pageSize;
    const rows = db
      .prepare(
        `SELECT * FROM projects ${whereSql} ${orderSql} LIMIT ? OFFSET ?`
      )
      .all(...args, pageSize, offset) as DbProjectRow[];

    const summary = db
      .prepare(
        `
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'Published' THEN 1 ELSE 0 END) AS published,
          SUM(CASE WHEN status = 'Draft' THEN 1 ELSE 0 END) AS draft
        FROM projects
      `
      )
      .get() as { total: number; published: number | null; draft: number | null };

    const categoryRows = db
      .prepare('SELECT DISTINCT category FROM projects ORDER BY category ASC')
      .all() as Array<{ category: string }>;

    res.json({
      projects: rows.map(mapProjectRow),
      total: countRow.count,
      page,
      pageSize,
      summary: {
        total: summary.total || 0,
        published: summary.published || 0,
        draft: summary.draft || 0,
      },
      categories: categoryRows.map((row) => row.category),
    });
  });

  app.post(
    '/api/admin/projects',
    requireAdminAuth,
    verifyCsrfProtection,
    (req, res) => {
      const validation = validateProjectPayload(req.body || {});
      if (!validation.valid || !validation.data) {
        return res.status(400).json({
          error: 'Please correct the highlighted fields.',
          errors: validation.errors,
        });
      }

      const data = validation.data;
      const slugConflict = db
        .prepare('SELECT id FROM projects WHERE slug = ?')
        .get(data.slug);
      if (slugConflict) {
        return res.status(409).json({
          error: 'A project with this slug already exists.',
          errors: { slug: 'Choose a unique project slug.' },
        });
      }

      const nowIso = new Date().toISOString();
      const result = db
        .prepare(
          `
          INSERT INTO projects (
            title, slug, description, overview, image_url, live_url,
            category, technologies, status, featured, display_order,
            mockup_variant, accent_tone, is_demo, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `
        )
        .run(
          data.title,
          data.slug,
          data.description,
          data.overview,
          data.image_url,
          data.live_url,
          data.category,
          JSON.stringify(data.technologies),
          data.status,
          data.featured ? 1 : 0,
          data.display_order,
          'business',
          'olive',
          0,
          nowIso,
          nowIso
        );

      const created = db
        .prepare('SELECT * FROM projects WHERE id = ?')
        .get(result.lastInsertRowid) as DbProjectRow;

      return res.status(201).json({ project: mapProjectRow(created) });
    }
  );

  app.put(
    '/api/admin/projects/:id',
    requireAdminAuth,
    verifyCsrfProtection,
    (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid project ID.' });
      }

      const existing = db
        .prepare('SELECT * FROM projects WHERE id = ?')
        .get(id) as DbProjectRow | undefined;
      if (!existing) {
        return res.status(404).json({ error: 'Project not found.' });
      }

      const validation = validateProjectPayload(req.body || {});
      if (!validation.valid || !validation.data) {
        return res.status(400).json({
          error: 'Please correct the highlighted fields.',
          errors: validation.errors,
        });
      }

      const data = validation.data;
      const slugConflict = db
        .prepare('SELECT id FROM projects WHERE slug = ? AND id != ?')
        .get(data.slug, id);
      if (slugConflict) {
        return res.status(409).json({
          error: 'Another project already uses this slug.',
          errors: { slug: 'Choose a unique project slug.' },
        });
      }

      const nowIso = new Date().toISOString();
      db.prepare(
        `
        UPDATE projects SET
          title = ?,
          slug = ?,
          description = ?,
          overview = ?,
          image_url = ?,
          live_url = ?,
          category = ?,
          technologies = ?,
          status = ?,
          featured = ?,
          display_order = ?,
          updated_at = ?
        WHERE id = ?
      `
      ).run(
        data.title,
        data.slug,
        data.description,
        data.overview,
        data.image_url,
        data.live_url,
        data.category,
        JSON.stringify(data.technologies),
        data.status,
        data.featured ? 1 : 0,
        data.display_order,
        nowIso,
        id
      );

      const updated = db
        .prepare('SELECT * FROM projects WHERE id = ?')
        .get(id) as DbProjectRow;

      return res.json({ project: mapProjectRow(updated) });
    }
  );

  app.patch(
    '/api/admin/projects/:id/featured',
    requireAdminAuth,
    verifyCsrfProtection,
    (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid project ID.' });
      }

      const existing = db
        .prepare('SELECT * FROM projects WHERE id = ?')
        .get(id) as DbProjectRow | undefined;
      if (!existing) {
        return res.status(404).json({ error: 'Project not found.' });
      }

      const nextFeatured =
        typeof req.body?.featured === 'boolean'
          ? req.body.featured
            ? 1
            : 0
          : existing.featured
          ? 0
          : 1;

      db.prepare('UPDATE projects SET featured = ?, updated_at = ? WHERE id = ?').run(
        nextFeatured,
        new Date().toISOString(),
        id
      );

      const updated = db
        .prepare('SELECT * FROM projects WHERE id = ?')
        .get(id) as DbProjectRow;
      return res.json({ project: mapProjectRow(updated) });
    }
  );

  app.delete(
    '/api/admin/projects/:id',
    requireAdminAuth,
    verifyCsrfProtection,
    (req, res) => {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid project ID.' });
      }

      const result = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
      if (result.changes === 0) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      return res.json({ deleted: true, id });
    }
  );

  // =========================================================================
  // PROTECTED ADMIN VISITOR ANALYTICS API
  // =========================================================================

  app.get('/api/admin/visitors', requireAdminAuth, (req, res) => {
    const rawRange = req.query.range;
    const range: TimeRange =
      rawRange === 'today' ||
      rawRange === '7d' ||
      rawRange === '30d' ||
      rawRange === '90d'
        ? rawRange
        : '30d';

    const rawGranularity = req.query.granularity;
    const granularity: Granularity =
      rawGranularity === 'daily' ||
      rawGranularity === 'weekly' ||
      rawGranularity === 'monthly'
        ? rawGranularity
        : 'daily';

    const rawDateFilter = req.query.dateFilter;
    const dateFilter: ActivityDateFilter =
      rawDateFilter === 'today' ||
      rawDateFilter === '7d' ||
      rawDateFilter === '30d' ||
      rawDateFilter === 'all'
        ? rawDateFilter
        : 'all';

    const q = typeof req.query.q === 'string' ? req.query.q : '';
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;

    const analytics = queryVisitorAnalytics(db, {
      range,
      granularity,
      q,
      dateFilter,
      page,
      pageSize,
    });

    res.json(analytics);
  });

  // =========================================================================
  // VITE / STATIC SPA SERVING
  // =========================================================================

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api')) {
        return next();
      }
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let html = fs.readFileSync(templatePath, 'utf-8');
        if (req.path.startsWith('/admin')) {
          html = html.replace(
            '</head>',
            '    <meta name="robots" content="noindex, nofollow, noarchive" />\n  </head>'
          );
        }
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));

    app.get('*', (req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      let html = fs.readFileSync(indexPath, 'utf-8');
      if (req.path.startsWith('/admin')) {
        html = html.replace(
          '</head>',
          '    <meta name="robots" content="noindex, nofollow, noarchive" />\n  </head>'
        );
      }
      res.status(200).set({ 'Content-Type': 'text/html' }).send(html);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
