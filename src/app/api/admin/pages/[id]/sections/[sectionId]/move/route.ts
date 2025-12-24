export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import localDb from '@/lib/localDb';
import { getSupabaseServer } from '@/lib/supabaseServer';

// POST /api/admin/pages/[id]/sections/[sectionId]/move
export async function POST(req: any, { params }: any) {
  const paramsObj = await params;
  const { sectionId, id: pageId } = paramsObj;
  try {
    const body = await req.json();
    const { direction } = body || {};
    if (direction !== 'up' && direction !== 'down') return NextResponse.json({ error: 'direction must be "up" or "down"' }, { status: 400 });

    try {
      const supabase = getSupabaseServer();
      if (supabase) {
        // load sections for this page
        const { data: sections, error } = await supabase.from('page_sections').select('*').order('order', { ascending: true }).eq('page_id', pageId);
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        const idx = (sections || []).findIndex((s: any) => s.id === sectionId);
        if (idx === -1) return NextResponse.json({ error: 'section not found in page' }, { status: 400 });
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= (sections || []).length) return NextResponse.json({ success: true });
        const a = sections[idx];
        const b = sections[targetIdx];
        // swap order values
        const { error: e1 } = await supabase.from('page_sections').update({ order: b.order }).eq('id', a.id);
        const { error: e2 } = await supabase.from('page_sections').update({ order: a.order }).eq('id', b.id);
        if (e1 || e2) return NextResponse.json({ error: (e1 || e2)?.message || 'failed to reorder' }, { status: 400 });
        return NextResponse.json({ success: true });
      }

      await localDb.reorderSection(sectionId, direction);
      return NextResponse.json({ success: true });
    } catch (inner: any) {
      return NextResponse.json({ error: inner?.message || String(inner) }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
