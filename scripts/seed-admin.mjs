import bcrypt from 'bcryptjs';
import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
  console.log('Usage: node scripts/seed-admin.mjs <email> <password>');
  process.exit(1);
}

const dataDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dataDir, 'weclearn.db');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

// minimal schema needed for users
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    name TEXT,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const hash = await bcrypt.hash(password, 10);

try {
  const info = db
    .prepare(`INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'admin')`)
    .run(email.toLowerCase().trim(), hash);

  console.log('✅ Admin created. id:', info.lastInsertRowid);
} catch (e) {
  console.log('⚠️ Could not create admin (maybe already exists?):', e.message);
  const row = db.prepare(`SELECT id, email, role FROM users WHERE email = ?`).get(email.toLowerCase().trim());
  console.log('Existing:', row);
}
