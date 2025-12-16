import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { getDb } from '@/lib/db';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session as any).role !== 'admin') return null;
  return session;
}

export async function GET() {
  const s = await requireAdmin();
  if (!s) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getDb();
  const rows = db.prepare(`SELECT id, name, enabled, is_active, config_json FROM payment_providers ORDER BY name`).all();
  return NextResponse.json({ providers: rows });
}

export async function POST(req: Request) {
  const s = await requireAdmin();
  if (!s) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null) as any;
  const providers = Array.isArray(body?.providers) ? body.providers : null;
  if (!providers) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });

  const db = getDb();
  const activeName = providers.find((p: any) => p.is_active)?.name ?? null;

  const up = db.prepare(
    `INSERT INTO payment_providers (name, enabled, is_active, config_json) VALUES (?, ?, ?, ?)
     ON CONFLICT(name) DO UPDATE SET enabled=excluded.enabled, is_active=excluded.is_active, config_json=excluded.config_json, updated_at=datetime('now')`
  );

  db.transaction(() => {
    // enforce single active
    if (activeName) db.prepare(`UPDATE payment_providers SET is_active = 0`).run();
    for (const p of providers) {
      up.run(
        String(p.name),
        p.enabled ? 1 : 0,
        activeName && p.name === activeName ? 1 : 0,
        JSON.stringify(p.config ?? {})
      );
    }
  })();

  return NextResponse.json({ ok: true });
}
