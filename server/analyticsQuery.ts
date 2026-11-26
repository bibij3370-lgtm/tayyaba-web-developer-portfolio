import type Database from 'better-sqlite3';

export type TimeRange = 'today' | '7d' | '30d' | '90d';
export type Granularity = 'daily' | 'weekly' | 'monthly';
export type ActivityDateFilter = 'all' | 'today' | '7d' | '30d';

export interface AnalyticsQueryParams {
  range?: TimeRange;
  granularity?: Granularity;
  q?: string;
  dateFilter?: ActivityDateFilter;
  page?: number;
  pageSize?: number;
}

export function getRangeStartIso(range: TimeRange, now = new Date()): string {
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
  return start.toISOString();
}

export function queryVisitorAnalytics(
  db: Database.Database,
  params: AnalyticsQueryParams = {},
  now = new Date()
) {
  const range: TimeRange = params.range || '30d';
  const granularity: Granularity = params.granularity || 'daily';
  const dateFilter: ActivityDateFilter = params.dateFilter || 'all';
  const search = (params.q || '').trim().toLowerCase();
  const page = Math.max(1, Math.floor(params.page || 1));
  const pageSize = Math.min(50, Math.max(5, Math.floor(params.pageSize || 10)));

  const todayStart = getRangeStartIso('today', now);
  const weekStart = getRangeStartIso('7d', now);
  const monthStart = getRangeStartIso('30d', now);
  const rangeStart = getRangeStartIso(range, now);

  const totalSummary = db
    .prepare(
      `
      SELECT
        COUNT(DISTINCT session_id) AS totalVisitors,
        COUNT(DISTINCT anonymous_visitor_id) AS uniqueVisitors,
        COUNT(*) AS totalPageViews
      FROM visitor_analytics
    `
    )
    .get() as {
    totalVisitors: number;
    uniqueVisitors: number;
    totalPageViews: number;
  };

  const todayRow = db
    .prepare(
      `SELECT COUNT(DISTINCT session_id) AS count FROM visitor_analytics WHERE visited_at >= ?`
    )
    .get(todayStart) as { count: number };

  const weekRow = db
    .prepare(
      `SELECT COUNT(DISTINCT session_id) AS count FROM visitor_analytics WHERE visited_at >= ?`
    )
    .get(weekStart) as { count: number };

  const monthRow = db
    .prepare(
      `SELECT COUNT(DISTINCT session_id) AS count FROM visitor_analytics WHERE visited_at >= ?`
    )
    .get(monthStart) as { count: number };

  // Time series grouping
  let bucketExpr = `substr(visited_at, 1, 10)`;
  if (range === 'today') {
    bucketExpr = `substr(visited_at, 12, 2) || ':00'`;
  } else if (granularity === 'weekly') {
    bucketExpr = `strftime('%Y-W%W', visited_at)`;
  } else if (granularity === 'monthly') {
    bucketExpr = `substr(visited_at, 1, 7)`;
  }

  const seriesRows = db
    .prepare(
      `
      SELECT
        ${bucketExpr} AS label,
        COUNT(DISTINCT session_id) AS visitors,
        COUNT(DISTINCT anonymous_visitor_id) AS uniqueVisitors,
        COUNT(*) AS pageViews
      FROM visitor_analytics
      WHERE visited_at >= ?
      GROUP BY label
      ORDER BY label ASC
    `
    )
    .all(rangeStart) as Array<{
    label: string;
    visitors: number;
    uniqueVisitors: number;
    pageViews: number;
  }>;

  // Top pages within selected range
  const rangeViewsRow = db
    .prepare(
      `SELECT COUNT(*) AS count FROM visitor_analytics WHERE visited_at >= ?`
    )
    .get(rangeStart) as { count: number };
  const rangeTotalViews = rangeViewsRow.count || 0;

  const topPagesRaw = db
    .prepare(
      `
      SELECT page_path AS pagePath, COUNT(*) AS views
      FROM visitor_analytics
      WHERE visited_at >= ?
      GROUP BY page_path
      ORDER BY views DESC, page_path ASC
      LIMIT 8
    `
    )
    .all(rangeStart) as Array<{ pagePath: string; views: number }>;

  const topPages = topPagesRaw.map((item) => ({
    pagePath: item.pagePath,
    views: item.views,
    percentage:
      rangeTotalViews > 0
        ? Math.round((item.views / rangeTotalViews) * 1000) / 10
        : 0,
  }));

  const devices = db
    .prepare(
      `
      SELECT device_type AS name, COUNT(*) AS count
      FROM visitor_analytics
      WHERE visited_at >= ?
      GROUP BY device_type
      ORDER BY count DESC
    `
    )
    .all(rangeStart) as Array<{ name: string; count: number }>;

  const browsers = db
    .prepare(
      `
      SELECT browser AS name, COUNT(*) AS count
      FROM visitor_analytics
      WHERE visited_at >= ?
      GROUP BY browser
      ORDER BY count DESC
      LIMIT 6
    `
    )
    .all(rangeStart) as Array<{ name: string; count: number }>;

  const referrers = db
    .prepare(
      `
      SELECT referrer AS name, COUNT(*) AS count
      FROM visitor_analytics
      WHERE visited_at >= ?
      GROUP BY referrer
      ORDER BY count DESC
      LIMIT 6
    `
    )
    .all(rangeStart) as Array<{ name: string; count: number }>;

  const countries = db
    .prepare(
      `
      SELECT country AS name, COUNT(*) AS count
      FROM visitor_analytics
      WHERE visited_at >= ?
      GROUP BY country
      ORDER BY count DESC
      LIMIT 6
    `
    )
    .all(rangeStart) as Array<{ name: string; count: number }>;

  // Paginated activity table
  const whereClauses: string[] = [];
  const whereArgs: unknown[] = [];

  if (dateFilter === 'today') {
    whereClauses.push('visited_at >= ?');
    whereArgs.push(todayStart);
  } else if (dateFilter === '7d') {
    whereClauses.push('visited_at >= ?');
    whereArgs.push(weekStart);
  } else if (dateFilter === '30d') {
    whereClauses.push('visited_at >= ?');
    whereArgs.push(monthStart);
  }

  if (search) {
    whereClauses.push(
      `(LOWER(page_path) LIKE ? OR LOWER(referrer) LIKE ? OR LOWER(device_type) LIKE ? OR LOWER(browser) LIKE ? OR LOWER(country) LIKE ?)`
    );
    const likePattern = `%${search}%`;
    whereArgs.push(
      likePattern,
      likePattern,
      likePattern,
      likePattern,
      likePattern
    );
  }

  const whereSql =
    whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const activityTotalRow = db
    .prepare(`SELECT COUNT(*) AS count FROM visitor_analytics ${whereSql}`)
    .get(...whereArgs) as { count: number };

  const offset = (page - 1) * pageSize;
  const activity = db
    .prepare(
      `
      SELECT
        id,
        page_path AS pagePath,
        referrer,
        device_type AS deviceType,
        browser,
        country,
        visited_at AS visitedAt
      FROM visitor_analytics
      ${whereSql}
      ORDER BY visited_at DESC, id DESC
      LIMIT ? OFFSET ?
    `
    )
    .all(...whereArgs, pageSize, offset) as Array<{
    id: number;
    pagePath: string;
    referrer: string;
    deviceType: string;
    browser: string;
    country: string;
    visitedAt: string;
  }>;

  return {
    summary: {
      totalVisitors: totalSummary.totalVisitors || 0,
      uniqueVisitors: totalSummary.uniqueVisitors || 0,
      todayVisitors: todayRow.count || 0,
      weekVisitors: weekRow.count || 0,
      monthVisitors: monthRow.count || 0,
      totalPageViews: totalSummary.totalPageViews || 0,
    },
    series: seriesRows,
    topPages,
    breakdowns: {
      devices,
      browsers,
      referrers,
      countries,
    },
    activity,
    activityTotal: activityTotalRow.count || 0,
    page,
    pageSize,
  };
}
