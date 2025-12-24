export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import localDb from '@/lib/localDb';
import { getSupabaseServer } from '@/lib/supabaseServer';

// PATCH /api/admin/templates/[id] - update template metadata
export async function PATCH(req: any, { params }: any) {
  const { id: templateId } = await params;
  try {
    const body = await req.json();
    const { name, props, thumbnail, cssHref } = body;

    const supabase = getSupabaseServer();
    if (supabase) {
      try {
        const updates: any = {};
        if (name !== undefined) updates.name = name;
        if (props !== undefined) updates.props = props;
        if (thumbnail !== undefined) updates.thumbnail = thumbnail;
        if (cssHref !== undefined) updates.css_href = cssHref;
        const { data, error } = await supabase.from('templates').update(updates).eq('id', templateId).select('*').single();
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });
        return NextResponse.json({ template: data }, { status: 200 });
      } catch (e: any) {
        return NextResponse.json({ error: e?.message || String(e) }, { status: 400 });
      }
    }

    const updated = await localDb.updateTemplate(templateId, { name, props, thumbnail, cssHref });
    return NextResponse.json({ template: updated }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || String(err) }, { status: 500 });
  }
}

// DELETE could be added later
