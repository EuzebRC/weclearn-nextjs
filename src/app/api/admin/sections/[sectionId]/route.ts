export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import localDb from '@/lib/localDb';
import { getSupabaseServer } from '@/lib/supabaseServer';

// PATCH /api/admin/sections/[sectionId] - update section props
export async function PATCH(req: any, { params }: any) {
  const { sectionId } = await params;
  try {
    const body = await req.json();
    const { props, order, type } = body || {};
    try {
      const supabase = getSupabaseServer();
      if (supabase) {
        const patch: any = {};
        if (props !== undefined) patch.props = props;
        if (order !== undefined) patch.order = order;
        if (type !== undefined) patch.type = type;
        const { data, error } = await supabase.from('page_sections').update(patch).eq('id', sectionId).select('*').single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ section: data });
      }

      try {
        const section = await localDb.updateSection(sectionId, { props, order, type });
        return NextResponse.json({ section });
      } catch (e: any) {
        try {
          const all = await localDb.readJson('sections', [] as any[]);
          // eslint-disable-next-line no-console
          console.error('localDb.updateSection failed for id:', sectionId, 'existing section ids:', (all || []).map((s: any) => s.id));
        } catch (e2) {
          // ignore
        }
        throw e;
      }
    } catch (inner: any) {
      return NextResponse.json({ error: inner?.message || String(inner) }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

// DELETE /api/admin/sections/[sectionId] - delete section
export async function DELETE(req: any, { params }: any) {
  const { sectionId } = await params;
  try {
    const supabase = getSupabaseServer();
    if (supabase) {
      const { error } = await supabase.from('page_sections').delete().eq('id', sectionId);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    await localDb.deleteSection(sectionId);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
