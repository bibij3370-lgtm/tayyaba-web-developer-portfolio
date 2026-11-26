import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { INITIAL_PROJECTS_SEED } from './seedData';

export interface DbProjectRow {
  id: number;
  title: string;
  slug: string;
  description: string;
  overview: string;
  image_url: string;
  live_url: string;
  category: string;
  technologies: string;
  status: 'Published' | 'Draft';
  featured: number;
  display_order: number;
  mockup_variant: string;
  accent_tone: 'olive' | 'charcoal' | 'sand' | 'stone';
  is_demo: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectRecord {
  id: number;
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
  mockup_variant: string;
  accent_tone: 'olive' | 'charcoal' | 'sand' | 'stone';
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export function mapProjectRow(row: DbProjectRow): ProjectRecord {
  let technologies: string[] = [];
  try {
    const parsed = JSON.parse(row.technologies);
    if (Array.isArray(parsed)) {
      technologies = parsed.map(String);
    }
  } catch {
    technologies = [];
  }
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description,
    overview: row.overview,
    image_url: row.image_url,
    live_url: row.live_url,
    category: row.category,
    technologies,
    status: row.status,
    featured: Boolean(row.featured),
    display_order: row.display_order,
    mockup_variant: row.mockup_variant,
    accent_tone: row.accent_tone,
    is_demo: Boolean(row.is_demo),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

let dbInstance: Database.Database | null = null;

export function getDb(dbPathOverride?: string): Database.Database {
  if (dbInstance && !dbPathOverride) {
    return dbInstance;
  }

  const targetPath =
    dbPathOverride || path.resolve(process.cwd(), 'data', 'portfolio.db');
  if (targetPath !== ':memory:') {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  }

  const db = new Database(targetPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      overview TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      live_url TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      technologies TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL CHECK(status IN ('Published', 'Draft')) DEFAULT 'Published',
      featured INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 1,
      mockup_variant TEXT NOT NULL DEFAULT 'business',
      accent_tone TEXT NOT NULL DEFAULT 'olive',
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_projects_status_order
      ON projects (status, featured DESC, display_order ASC, id ASC);

    CREATE INDEX IF NOT EXISTS idx_projects_slug
      ON projects (slug);

    CREATE TABLE IF NOT EXISTS visitor_analytics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      anonymous_visitor_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      page_path TEXT NOT NULL,
      referrer TEXT NOT NULL DEFAULT 'Direct',
      device_type TEXT NOT NULL CHECK(device_type IN ('Desktop', 'Mobile', 'Tablet')),
      browser TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT 'Not Disclosed',
      visited_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_visitors_visited_at
      ON visitor_analytics (visited_at DESC);

    CREATE INDEX IF NOT EXISTS idx_visitors_anon_id
      ON visitor_analytics (anonymous_visitor_id);

    CREATE INDEX IF NOT EXISTS idx_visitors_page_path
      ON visitor_analytics (page_path);

    CREATE INDEX IF NOT EXISTS idx_visitors_session_id
      ON visitor_analytics (session_id);

    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK(id = 1),
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token_hash TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires
      ON admin_sessions (expires_at);
  `);

  const countRow = db
    .prepare('SELECT COUNT(*) as total FROM projects')
    .get() as { total: number };

  if (countRow.total === 0) {
    const nowIso = new Date().toISOString();
    const insertStmt = db.prepare(`
      INSERT INTO projects (
        title, slug, description, overview, image_url, live_url,
        category, technologies, status, featured, display_order,
        mockup_variant, accent_tone, is_demo, created_at, updated_at
      ) VALUES (
        @title, @slug, @description, @overview, @image_url, @live_url,
        @category, @technologies, @status, @featured, @display_order,
        @mockup_variant, @accent_tone, @is_demo, @created_at, @updated_at
      )
    `);

    const seedAll = db.transaction(() => {
      for (const item of INITIAL_PROJECTS_SEED) {
        insertStmt.run({
          title: item.title,
          slug: item.slug,
          description: item.description,
          overview: item.overview,
          image_url: item.image_url,
          live_url: item.live_url,
          category: item.category,
          technologies: JSON.stringify(item.technologies),
          status: item.status,
          featured: item.featured ? 1 : 0,
          display_order: item.display_order,
          mockup_variant: item.mockup_variant,
          accent_tone: item.accent_tone,
          is_demo: item.is_demo ? 1 : 0,
          created_at: nowIso,
          updated_at: nowIso,
        });
      }
    });

    seedAll();
  }

  if (!dbPathOverride) {
    dbInstance = db;
  }

  return db;
}
