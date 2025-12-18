export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import localDb from '@/lib/localDb';

// GET /api/admin/templates - list templates (seeds if empty)
export async function GET() {
  try {
    const templates = await localDb.seedTemplatesIfEmpty();
    return NextResponse.json({ templates });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
