export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import localDb from '@/lib/localDb';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { normalizeSlug, isKebabCase } from '@/lib/slug';

// GET /api/admin/pages - list pages
export async function GET() {
  try {
    const supabase = getSupabaseServer();
    if (supabase) {
      const { data, error } = await supabase.from('pages').select('*').order('created_at', { ascending: false });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ pages: data || [] });
    }
    const pages = await localDb.listPages();
    return NextResponse.json({ pages });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}

// POST /api/admin/pages - create page using local JSON DB
export async function POST(req: any) {
  try {
    const body = await req.json();
    let { name, slug } = body || {};
    if (!name) return NextResponse.json({ error: 'name is required' }, { status: 400 });
    if (!slug) slug = normalizeSlug(name);
    slug = normalizeSlug(slug);
    if (!isKebabCase(slug)) return NextResponse.json({ error: 'slug must be lowercase kebab-case' }, { status: 400 });

    try {
      const supabase = getSupabaseServer();
      if (supabase) {
        const { data, error } = await supabase.from('pages').insert([{ name, slug, status: 'draft' }]).select('*');
        if (error) {
          const msg = error.message || String(error);
          if (msg.includes('duplicate') || msg.includes('unique')) return NextResponse.json({ error: 'slug already exists' }, { status: 409 });
          return NextResponse.json({ error: msg }, { status: 400 });
        }
        return NextResponse.json({ page: (data && data[0]) || null }, { status: 201 });
      }

      const page = await localDb.createPage({ name, slug });
      return NextResponse.json({ page }, { status: 201 });
    } catch (inner: any) {
      const msg = inner?.message || String(inner);
      if (msg.includes('slug already exists')) return NextResponse.json({ error: msg }, { status: 409 });
      return NextResponse.json({ error: msg }, { status: 400 });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message || String(err) }, { status: 500 });
  }
}
