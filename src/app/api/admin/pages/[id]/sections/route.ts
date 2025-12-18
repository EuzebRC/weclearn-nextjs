export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import localDb from '@/lib/localDb';
import { getSupabaseServer } from '@/lib/supabaseServer';

// POST /api/admin/pages/[id]/sections - add section
export async function POST(req: any, { params }: any) {
  const { id: pageId } = await params;
  try {
    const body = await req.json();
    const { type, props = {} } = body;
    if (!type) return NextResponse.json({ error: 'type is required' }, { status: 400 });

    try {
      const supabase = getSupabaseServer();
      if (supabase) {
        const payload = { page_id: pageId, type, order: 0, props };
        const { data, error } = await supabase.from('page_sections').insert([payload]).select('*');
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ section: (data && data[0]) || null }, { status: 201 });
      }

      const section = await localDb.addSection(pageId, { type, props });
      return NextResponse.json({ section }, { status: 201 });
    } catch (inner: any) {
      return NextResponse.json({ error: inner?.message || String(inner) }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
