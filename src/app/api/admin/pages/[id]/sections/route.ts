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
      const cssHref = body.cssHref as string | undefined;
      const supabase = getSupabaseServer();
      if (supabase) {
        const payload = { page_id: pageId, type, order: 0, props };
        const { data, error } = await supabase.from('page_sections').insert([payload]).select('*');
        if (error) return NextResponse.json({ error: error.message }, { status: 400 });

        // persist template css to page design if provided
        if (cssHref) {
          try {
            const { data: pageData, error: pgErr } = await supabase.from('pages').select('design').eq('id', pageId).single();
            if (!pgErr) {
              const existingDesign = (pageData && pageData.design) || {};
              const newDesign = { ...(existingDesign || {}), importedTemplateCss: cssHref };
              await supabase.from('pages').update({ design: JSON.stringify(newDesign) }).eq('id', pageId);
            }
          } catch (e) {
            // don't block section creation on design update failure
          }
        }

        return NextResponse.json({ section: (data && data[0]) || null }, { status: 201 });
      }

      const section = await localDb.addSection(pageId, { type, props });
      // persist template css into page design for local DB
      if (cssHref) {
        try {
          const page = await localDb.getPageById(pageId);
          const existing = page?.design || {};
          await localDb.updatePage(pageId, { design: { ...(existing || {}), importedTemplateCss: cssHref } });
        } catch (e) {
          // ignore design persist errors
        }
      }

      return NextResponse.json({ section }, { status: 201 });
    } catch (inner: any) {
      return NextResponse.json({ error: inner?.message || String(inner) }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
