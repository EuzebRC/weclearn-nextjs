import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.join(process.cwd?.() || '.', 'data');
const DB_PATH = path.join(DATA_DIR, 'weclearn.db');

let dbSingleton: Database.Database | null = null;

function initSchema(db: Database.Database) {
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      description_short TEXT NOT NULL DEFAULT '',
      description_long TEXT NOT NULL DEFAULT '',
      image_profile TEXT,
      image_background TEXT,
      video_intro TEXT,
      category TEXT NOT NULL DEFAULT 'General',
      level TEXT NOT NULL DEFAULT 'Beginner',
      is_paid INTEGER NOT NULL DEFAULT 0,
      price_cents INTEGER NOT NULL DEFAULT 0,
      currency TEXT NOT NULL DEFAULT 'RWF',
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS course_leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      course_id INTEGER NOT NULL,
      user_id INTEGER,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      message TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY(course_id) REFERENCES courses(id),
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'enrolled',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, course_id),
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(course_id) REFERENCES courses(id)
    );

    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'draft',
      content_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS page_revisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_id INTEGER NOT NULL,
      snapshot_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_by INTEGER,
      FOREIGN KEY(page_id) REFERENCES pages(id),
      FOREIGN KEY(created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS search_keywords (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword TEXT NOT NULL UNIQUE,
      synonyms_json TEXT NOT NULL DEFAULT '[]',
      target_slug TEXT NOT NULL,
      priority INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS payment_providers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      enabled INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 0,
      config_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Ensure migrations for added columns in `courses` table (if table existed before)
  try {
    const cols = db.prepare(`PRAGMA table_info(courses)`).all() as Array<{ name: string }>;
    const existing = new Set(cols.map((c) => c.name));
    const migrations: Array<{ name: string; ddl: string }> = [
      { name: 'description_short', ddl: `ALTER TABLE courses ADD COLUMN description_short TEXT NOT NULL DEFAULT ''` },
      { name: 'description_long', ddl: `ALTER TABLE courses ADD COLUMN description_long TEXT NOT NULL DEFAULT ''` },
      { name: 'image_profile', ddl: `ALTER TABLE courses ADD COLUMN image_profile TEXT` },
      { name: 'image_background', ddl: `ALTER TABLE courses ADD COLUMN image_background TEXT` },
      { name: 'video_intro', ddl: `ALTER TABLE courses ADD COLUMN video_intro TEXT` },
      { name: 'skills', ddl: `ALTER TABLE courses ADD COLUMN skills TEXT NOT NULL DEFAULT '[]'` },
    ];

    for (const m of migrations) {
      if (!existing.has(m.name)) {
        try {
          db.exec(m.ddl);
        } catch (err) {
          // ignore individual migration errors but log
          // eslint-disable-next-line no-console
          console.error('Migration failed for', m.name, err);
        }
      }
    }
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('Failed to run migrations for courses table', e);
  }
}

export function getDb(): Database.Database {
  if (dbSingleton) return dbSingleton;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(DB_PATH);
  initSchema(db);
  dbSingleton = db;
  return db;
}
