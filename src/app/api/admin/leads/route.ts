import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getDb } from '@/lib/db';

export async function GET() {
  const session = await auth();
  if (!session?.user || (session as any).user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const db = getDb();
  const leads = db
    .prepare(
      `
      SELECT
        l.id,
        l.course_id,
        l.user_id,
        l.name,
        l.email,
        l.phone,
        l.message,
        l.created_at,
        c.title as course_title
      FROM course_leads l
      LEFT JOIN courses c ON c.id = l.course_id
      ORDER BY l.created_at DESC
      `
    )
    .all();

  return NextResponse.json({ leads });
}
