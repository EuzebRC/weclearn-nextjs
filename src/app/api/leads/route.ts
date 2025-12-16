import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getDb } from '@/lib/db';

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null) as any;
  if (!body?.courseId || !body?.name || !body?.email) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  }

  const db = getDb();
  db.prepare(
    `INSERT INTO course_leads (course_id, user_id, name, email, phone, message) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    Number(body.courseId),
    Number((session as any).user.id),
    String(body.name),
    String(body.email),
    body.phone ? String(body.phone) : null,
    body.message ? String(body.message) : null,
  );

  return NextResponse.json({ ok: true });
}
