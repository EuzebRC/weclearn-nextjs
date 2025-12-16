import { NextResponse } from 'next/server';
import { createUser, getUserByEmail } from '@/lib/users';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null) as any;
  const email = String(body?.email ?? '').toLowerCase().trim();
  const password = String(body?.password ?? '');
  const name = String(body?.name ?? '').trim();

  if (!email || !email.includes('@') || password.length < 6) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 400 });
  }
  if (getUserByEmail(email)) {
    return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
  }

  await createUser({ email, password, name: name || undefined, role: 'student' });
  return NextResponse.json({ ok: true });
}
