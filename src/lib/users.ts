import bcrypt from 'bcryptjs';
import { getDb } from './db';

export type UserRow = {
  id: number;
  email: string;
  name: string | null;
  password_hash: string;
  role: 'admin' | 'student';
};

export async function createUser(params: {
  email: string;
  password: string;
  name?: string;
  role?: 'admin' | 'student';
}) {
  const db = getDb();
  const hash = await bcrypt.hash(params.password, 10);
  const stmt = db.prepare(
    `INSERT INTO users (email, name, password_hash, role) VALUES (?, ?, ?, ?)`
  );
  const info = stmt.run(
    params.email.toLowerCase().trim(),
    params.name ?? null,
    hash,
    params.role ?? 'student'
  );
  return { id: Number(info.lastInsertRowid) };
}

export function getUserByEmail(email: string): UserRow | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT id, email, name, password_hash, role FROM users WHERE email = ?`)
    .get(email.toLowerCase().trim());
  return (row as UserRow) ?? null;
}

export function getUserById(id: number): { id: number; email: string; name: string | null; role: 'admin' | 'student' } | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT id, email, name, role FROM users WHERE id = ?`)
    .get(id);
  return (row as any) ?? null;
}

export async function verifyPassword(user: UserRow, password: string) {
  return bcrypt.compare(password, user.password_hash);
}
