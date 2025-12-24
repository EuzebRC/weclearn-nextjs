export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import localDb from '@/lib/localDb';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { getDb } from '@/lib/db';

// GET /api/admin/pages/[id] - get page including sections ordered
export async function GET(req: any, { params }: any) {
  const { id } = await params;
  try {
    const supabase = getSupabaseServer();
    if (supabase) {
      const { data: pages, error: pageError } = await supabase.from('pages').select('*').eq('id', id).limit(1).single();
      if (pageError || !pages) return NextResponse.json({ error: 'page not found' }, { status: 404 });
      const { data: sections, error: sectionsError } = await supabase.from('page_sections').select('*').eq('page_id', id).order('order', { ascending: true });
      if (sectionsError) return NextResponse.json({ error: sectionsError.message }, { status: 500 });
      return NextResponse.json({ page: pages, sections: sections || [] });
    }

    const page = await localDb.getPageById(id);
    if (!page) return NextResponse.json({ error: 'page not found' }, { status: 404 });
    const sections = await localDb.listSections(id);
    return NextResponse.json({ page, sections });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

// PATCH /api/admin/pages/[id] - update name/slug/status
export async function PATCH(req: any, { params }: any) {
  const { id } = await params;
  try {
    const body = await req.json();
    const { name, slug, status, design } = body || {};
    try {
      const supabase = getSupabaseServer();
      if (supabase) {
        const update = { ...(name !== undefined ? { name } : {}), ...(slug !== undefined ? { slug } : {}), ...(status !== undefined ? { status } : {}) };
        const { data, error } = await supabase.from('pages').update(update).eq('id', id).select('*').single();
        if (error) {
          const msg = error.message || String(error);
          if (msg.includes('duplicate') || msg.includes('unique')) return NextResponse.json({ error: 'slug already exists' }, { status: 409 });
          if (msg.includes('not found')) return NextResponse.json({ error: msg }, { status: 404 });
          return NextResponse.json({ error: msg }, { status: 400 });
        }
        return NextResponse.json({ page: data });
      }

      const page = await localDb.updatePage(id, { name, slug, status, design });

      // keep search index in sync for local DB (sqlite search_keywords table)
      try {
        const db = getDb();
        if (status === 'published') {
          // insert or replace keyword for this page so it appears in search suggestions
          const targetSlug = `/${page.slug.replace(/^\//, '')}`;
          // Use the page name as keyword and a default priority
          db.prepare(
            `INSERT OR REPLACE INTO search_keywords (keyword, synonyms_json, target_slug, priority, created_at, updated_at)
             VALUES (?, ?, ?, ?, datetime('now'), datetime('now'))`
          ).run(page.name, '[]', targetSlug, 50);
        } else {
          // remove from search keywords when unpublished
          const targetSlug = `/${page.slug.replace(/^\//, '')}`;
          db.prepare(`DELETE FROM search_keywords WHERE target_slug = ? OR keyword = ?`).run(targetSlug, page.name);
        }
      } catch (e) {
        // don't fail the update if search indexing has issues; just log
        // eslint-disable-next-line no-console
        console.error('Search index update failed for page', id, e);
      }
      return NextResponse.json({ page });
    } catch (inner: any) {
      const msg = inner?.message || String(inner);
      if (msg.includes('slug already exists')) return NextResponse.json({ error: msg }, { status: 409 });
      if (msg.includes('not found')) return NextResponse.json({ error: msg }, { status: 404 });
      return NextResponse.json({ error: msg }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

// DELETE /api/admin/pages/[id] - delete page and its sections
export async function DELETE(req: any, { params }: any) {
  const { id } = await params;
  try {
    const supabase = getSupabaseServer();
    if (supabase) {
      // delete sections first
      const { error: e1 } = await supabase.from('page_sections').delete().eq('page_id', id);
      if (e1) return NextResponse.json({ error: e1.message }, { status: 500 });
      const { error: e2 } = await supabase.from('pages').delete().eq('id', id);
      if (e2) return NextResponse.json({ error: e2.message }, { status: 500 });
      return NextResponse.json({ success: true });
    }

    await localDb.deletePage(id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
