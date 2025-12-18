import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session as any).role !== 'admin') return null;
  return session;
}

export async function POST(req: any) {
  const s = await requireAdmin();
  if (!s) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure public/uploads directory exists
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'courses');
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }

    // Determine extension
    let ext = 'mp4';
    if (file.name) {
      const m = file.name.match(/\.([a-z0-9]+)$/i);
      if (m) ext = m[1];
    } else if (file.type) {
      if (file.type === 'video/webm') ext = 'webm';
      else if (file.type === 'video/ogg') ext = 'ogg';
      else if (file.type === 'video/mp4') ext = 'mp4';
    }

    const timestamp = Date.now();
    const filename = `video-${timestamp}.${ext}`;
    const filepath = join(uploadDir, filename);

    writeFileSync(filepath, buffer);

    const url = `/uploads/courses/${filename}`;
    return NextResponse.json({ url, ok: true });
  } catch (error) {
    console.error('Video upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
