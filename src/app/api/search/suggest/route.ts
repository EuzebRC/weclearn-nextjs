import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') ?? '').trim();
  if (!q) return NextResponse.json({ results: [] });

  const db = getDb();
  const like = `%${q.toLowerCase()}%`;

  const keywordRows = db
    .prepare(
      `SELECT keyword, target_slug, priority FROM search_keywords
       WHERE lower(keyword) LIKE ? ORDER BY priority DESC LIMIT 8`
    )
    .all(like) as Array<{ keyword: string; target_slug: string; priority: number }>;

  const courseRows = db
    .prepare(
      `SELECT title, slug, category FROM courses
       WHERE lower(title) LIKE ? AND status = 'published'
       ORDER BY updated_at DESC LIMIT 8`
    )
    .all(like) as Array<{ title: string; slug: string; category: string }>;

  const results = [
    ...keywordRows.map((r) => ({
      label: r.keyword,
      href: `/${r.target_slug.replace(/^\//, '')}`,
      meta: 'Shortcut',
    })),
    ...courseRows.map((c) => ({
      label: c.title,
      href: `/courses/${c.slug}`,
      meta: c.category,
    })),
  ].slice(0, 10);

  return NextResponse.json({ results });
}
