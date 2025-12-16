import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session as any).role !== 'admin') return null;
  return session;
}

export async function POST(req: Request) {
  const s = await requireAdmin();
  if (!s) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string;

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    if (!type || !['profile', 'background'].includes(type)) {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure public/uploads directory exists
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'courses');
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const ext = file.type === 'image/png' ? 'png' : 'jpg';
    const filename = `${type}-${timestamp}.${ext}`;
    const filepath = join(uploadDir, filename);

    // Write file
    writeFileSync(filepath, buffer);

    // Return public URL
    const url = `/uploads/courses/${filename}`;
    return NextResponse.json({ url, ok: true });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
