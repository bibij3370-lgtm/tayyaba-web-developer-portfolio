import test from 'node:test';
import assert from 'node:assert/strict';
import {
  deriveAnonymousVisitorId,
  hashPassword,
  LoginRateLimiter,
  normalizeSlug,
  parseUserAgent,
  sanitizeUrl,
  signSessionToken,
  validateProjectPayload,
  verifyPassword,
  verifySignedSessionToken,
} from './security';
import { getDb } from './db';
import { queryVisitorAnalytics } from './analyticsQuery';

test('scrypt password hashing verifies matching password and rejects wrong password', () => {
  const hash = hashPassword('MyStrongAdminPass!2026');
  assert.ok(hash.includes(':'));
  assert.equal(verifyPassword('MyStrongAdminPass!2026', hash), true);
  assert.equal(verifyPassword('WrongPassword', hash), false);
});

test('signed session token verifies authentic tokens and rejects tampered tokens', () => {
  const secret = 'test-signing-secret-12345';
  const signed = signSessionToken('raw-session-token-abc', secret);
  assert.equal(verifySignedSessionToken(signed, secret), 'raw-session-token-abc');
  assert.equal(verifySignedSessionToken(`${signed}x`, secret), null);
  assert.equal(verifySignedSessionToken(signed, 'other-secret'), null);
});

test('LoginRateLimiter blocks after max failed attempts and resets on success', () => {
  const limiter = new LoginRateLimiter(3, 60_000);
  const t0 = 1_000_000;
  assert.equal(limiter.check('1.2.3.4', t0).allowed, true);
  limiter.recordFailure('1.2.3.4', t0);
  limiter.recordFailure('1.2.3.4', t0 + 100);
  const third = limiter.recordFailure('1.2.3.4', t0 + 200);
  assert.equal(third.blocked, true);
  assert.equal(limiter.check('1.2.3.4', t0 + 500).allowed, false);
  limiter.reset('1.2.3.4');
  assert.equal(limiter.check('1.2.3.4', t0 + 600).allowed, true);
});

test('sanitizeUrl and validateProjectPayload block XSS schemes and validate required fields', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(sanitizeUrl('https://tayyaba.dev/work'), 'https://tayyaba.dev/work');
  assert.equal(
    sanitizeUrl('/src/assets/images/demo.jpg', true),
    '/src/assets/images/demo.jpg'
  );
  assert.equal(normalizeSlug('  E-Commerce Storefront 2026! '), 'e-commerce-storefront-2026');

  const invalid = validateProjectPayload({
    title: 'A',
    description: 'short',
    live_url: 'javascript:alert(1)',
    category: '',
    technologies: '',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.description);
  assert.ok(invalid.errors.live_url);
  assert.ok(invalid.errors.category);
  assert.ok(invalid.errors.technologies);

  const valid = validateProjectPayload({
    title: 'Studio Editorial Store',
    description: 'A calm luxury storefront built with React and Tailwind CSS.',
    image_url: 'https://example.com/preview.jpg',
    live_url: 'https://example.com/live',
    category: 'E-Commerce',
    technologies: 'React, Tailwind CSS, TypeScript',
    status: 'Published',
    featured: true,
    display_order: 2,
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.data?.slug, 'studio-editorial-store');
  assert.deepEqual(valid.data?.technologies, ['React', 'Tailwind CSS', 'TypeScript']);
});

test('parseUserAgent and deriveAnonymousVisitorId classify traffic cleanly without raw IP storage', () => {
  const mobileUa = parseUserAgent(
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1'
  );
  assert.equal(mobileUa.isBot, false);
  assert.equal(mobileUa.deviceType, 'Mobile');
  assert.equal(mobileUa.browser, 'Safari');

  const botUa = parseUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)');
  assert.equal(botUa.isBot, true);

  const anonId = deriveAnonymousVisitorId('203.0.113.42', 'Chrome', 'salt-1', '2026-11-25');
  assert.equal(anonId.length, 20);
  assert.equal(anonId.includes('203.0.113.42'), false);
});

test('SQLite database seeds 20 projects and aggregates real visitor analytics', () => {
  const db = getDb(':memory:');
  const projectCount = db
    .prepare('SELECT COUNT(*) as total FROM projects')
    .get() as { total: number };
  assert.equal(projectCount.total, 20);

  const now = new Date('2026-11-25T12:00:00.000Z');
  const insertVisit = db.prepare(`
    INSERT INTO visitor_analytics (
      anonymous_visitor_id, session_id, page_path, referrer, device_type, browser, country, visited_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertVisit.run('anon-1', 'sess-1', '/', 'Direct', 'Desktop', 'Chrome', 'PK', '2026-11-25T10:00:00.000Z');
  insertVisit.run('anon-1', 'sess-1', '/#projects', 'Internal', 'Desktop', 'Chrome', 'PK', '2026-11-25T10:02:00.000Z');
  insertVisit.run('anon-2', 'sess-2', '/', 'github.com', 'Mobile', 'Safari', 'AE', '2026-11-24T09:00:00.000Z');

  const stats = queryVisitorAnalytics(db, { range: '30d', granularity: 'daily' }, now);
  assert.equal(stats.summary.totalVisitors, 2);
  assert.equal(stats.summary.uniqueVisitors, 2);
  assert.equal(stats.summary.todayVisitors, 1);
  assert.equal(stats.summary.totalPageViews, 3);
  assert.equal(stats.topPages[0].pagePath, '/');
  assert.equal(stats.topPages[0].views, 2);
  assert.equal(stats.activityTotal, 3);
  db.close();
});
