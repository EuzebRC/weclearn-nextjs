import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { deleteCourse, upsertCourse } from '@/lib/courses';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session as any).role !== 'admin') return null;
  return session;
}

export async function POST(req: any) {
  const s = await requireAdmin();
  if (!s) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json().catch(() => null) as any;
    if (!body?.title || !body?.slug) return NextResponse.json({ error: 'Missing title/slug' }, { status: 400 });

    const result = upsertCourse({
    title: String(body.title),
    slug: String(body.slug),
    description: String(body.description ?? ''),
    description_short: String(body.description_short ?? ''),
    description_long: String(body.description_long ?? ''),
    image_profile: body.image_profile ? String(body.image_profile) : undefined,
    image_background: body.image_background ? String(body.image_background) : undefined,
    video_intro: body.video_intro ? String(body.video_intro) : undefined,
    skills: Array.isArray(body.skills) ? body.skills.map(String) : [],
    category: String(body.category ?? 'General'),
    level: String(body.level ?? 'Beginner'),
      is_paid: body.is_paid ? 1 : 0,
    price_cents: Number(body.price_cents ?? 0),
    currency: String(body.currency ?? 'RWF'),
    status: String(body.status ?? 'draft'),
  });
    return NextResponse.json({ ok: true, id: result.id });
  } catch (err) {
    // Log error on server for diagnosis and return JSON error
    // eslint-disable-next-line no-console
    console.error('Failed to upsert course', err);
    return NextResponse.json({ error: 'Failed to save course', details: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: any) {
  const s = await requireAdmin();
  if (!s) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get('id') ?? 0);
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  deleteCourse(id);
  return NextResponse.json({ ok: true });
}
