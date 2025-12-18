import { getDb } from './db';

export type Course = {
  id: number;
  slug: string;
  title: string;
  description: string;
  description_short?: string;
  description_long?: string;
  image_profile?: string;
  image_background?: string;
  video_intro?: string;
  skills?: string[];
  category: string;
  level: string;
  is_paid: number;
  price_cents: number;
  currency: string;
  status: string;
};

export function listPublishedCourses(limit = 12): Course[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, slug, title, description, description_short, description_long, image_profile, image_background, video_intro, skills, category, level, is_paid, price_cents, currency, status
       FROM courses WHERE status = 'published'
       ORDER BY updated_at DESC LIMIT ?`
    )
    .all(limit) as any[];
  return rows.map((r) => ({ ...r, skills: r.skills ? JSON.parse(r.skills) : [] })) as Course[];
}

export function getCourseBySlug(slug: string): Course | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, slug, title, description, description_short, description_long, image_profile, image_background, video_intro, skills, category, level, is_paid, price_cents, currency, status
       FROM courses WHERE slug = ?`
    )
    .get(slug) as any;
  if (!row) return null;
  row.skills = row.skills ? JSON.parse(row.skills) : [];
  return row as Course;
}

export function getCourseById(id: number): Course | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, slug, title, description, description_short, description_long, image_profile, image_background, video_intro, skills, category, level, is_paid, price_cents, currency, status
       FROM courses WHERE id = ?`
    )
    .get(id) as any;
  if (!row) return null;
  row.skills = row.skills ? JSON.parse(row.skills) : [];
  return row as Course;
}

export function upsertCourse(course: Partial<Course> & { title: string; slug: string }) {
  const db = getDb();
  const existing = db.prepare(`SELECT id FROM courses WHERE slug = ?`).get(course.slug) as any;
  if (existing?.id) {
    db.prepare(
      `UPDATE courses SET title=?, description=?, description_short=?, description_long=?, image_profile=?, image_background=?, video_intro=?, skills=?, category=?, level=?, is_paid=?, price_cents=?, currency=?, status=?, updated_at=datetime('now') WHERE id=?`
    ).run(
      course.title,
      course.description ?? '',
      course.description_short ?? '',
      course.description_long ?? '',
      course.image_profile ?? null,
      course.image_background ?? null,
      course.video_intro ?? null,
      JSON.stringify(course.skills ?? []),
      course.category ?? 'General',
      course.level ?? 'Beginner',
      Number(course.is_paid ?? 0),
      Number(course.price_cents ?? 0),
      course.currency ?? 'RWF',
      course.status ?? 'draft',
      existing.id
    );
    return { id: existing.id };
  }
  const info = db.prepare(
    `INSERT INTO courses (slug, title, description, description_short, description_long, image_profile, image_background, video_intro, skills, category, level, is_paid, price_cents, currency, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    course.slug,
    course.title,
    course.description ?? '',
    course.description_short ?? '',
    course.description_long ?? '',
    course.image_profile ?? null,
    course.image_background ?? null,
    course.video_intro ?? null,
    JSON.stringify(course.skills ?? []),
    course.category ?? 'General',
    course.level ?? 'Beginner',
    Number(course.is_paid ?? 0),
    Number(course.price_cents ?? 0),
    course.currency ?? 'RWF',
    course.status ?? 'draft'
  );
  return { id: Number(info.lastInsertRowid) };
}

export function listCoursesAdmin(): Course[] {
  const db = getDb();
  const rows = db.prepare(`SELECT id, slug, title, description, description_short, description_long, image_profile, image_background, video_intro, skills, category, level, is_paid, price_cents, currency, status FROM courses ORDER BY updated_at DESC`).all() as any[];
  return rows.map((r) => ({ ...r, skills: r.skills ? JSON.parse(r.skills) : [] })) as Course[];
}

export function deleteCourse(id: number) {
  const db = getDb();
  db.prepare(`DELETE FROM courses WHERE id = ?`).run(id);
}
