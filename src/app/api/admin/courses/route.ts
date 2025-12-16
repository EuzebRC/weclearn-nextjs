import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { deleteCourse, upsertCourse } from '@/lib/courses';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session as any).role !== 'admin') return null;
  return session;
}

export async function POST(req: Request) {
  const s = await requireAdmin();
  if (!s) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null) as any;
  if (!body?.title || !body?.slug) return NextResponse.json({ error: 'Missing title/slug' }, { status: 400 });

  const result = upsertCourse({
    title: String(body.title),
    slug: String(body.slug),
    description: String(body.description ?? ''),
    description_short: String(body.description_short ?? ''),
    description_long: String(body.description_long ?? ''),
    image_profile: body.image_profile ? String(body.image_profile) : null,
    image_background: body.image_background ? String(body.image_background) : null,
    video_intro: body.video_intro ? String(body.video_intro) : null,
    category: String(body.category ?? 'General'),
    level: String(body.level ?? 'Beginner'),
    is_paid: body.is_paid ? 1 : 0,
    price_cents: Number(body.price_cents ?? 0),
    currency: String(body.currency ?? 'RWF'),
    status: String(body.status ?? 'draft'),
  });

  return NextResponse.json({ ok: true, id: result.id });
}

export async function DELETE(req: Request) {
  const s = await requireAdmin();
  if (!s) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get('id') ?? 0);
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  deleteCourse(id);
  return NextResponse.json({ ok: true });
}
