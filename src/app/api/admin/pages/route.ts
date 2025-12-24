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
      // include built-in site routes (home, contact) so the admin list shows them
      const builtIns = [
        { id: '__home', name: 'Home', slug: '', status: 'published' },
        { id: '__contact', name: 'Contact', slug: 'contact', status: 'published' },
      ];
      const existingSlugs = new Set((data || []).map((p: any) => (p.slug || '').toString()));
      const merged = [...builtIns.filter((b) => !existingSlugs.has(b.slug)), ...(data || [])];
      return NextResponse.json({ pages: merged });
    }
    const pages = await localDb.listPages();
    // include built-in site routes (home, contact)
    const builtIns = [
      { id: '__home', name: 'Home', slug: '', status: 'published', createdAt: new Date().toISOString() },
      { id: '__contact', name: 'Contact', slug: 'contact', status: 'published', createdAt: new Date().toISOString() },
    ];
    const existingSlugs = new Set((pages || []).map((p: any) => (p.slug || '').toString()));
    const merged = [...builtIns.filter((b) => !existingSlugs.has(b.slug)), ...pages];
    // Do not include the generic courses listing page here since courses are managed separately
    const filtered = merged.filter((p) => (p.slug || '').toString() !== 'courses');
    return NextResponse.json({ pages: filtered });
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
