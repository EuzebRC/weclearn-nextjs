import Navbar from '@/components/site/Navbar';
import SectionRenderer from '@/components/SectionRenderer';
import Script from 'next/script';
import localDb from '@/lib/localDb';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { notFound } from 'next/navigation';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = getSupabaseServer();
  let page: any | undefined;
  let sections: any[] = [];

  if (supabase) {
    // fetch from supabase tables
    const { data: pagesData } = await supabase.from('pages').select('*').eq('slug', slug).limit(1);
    page = pagesData && pagesData.length ? pagesData[0] : undefined;
    if (!page) return notFound();
    const { data: secs } = await supabase.from('page_sections').select('*').eq('page_id', page.id).order('order', { ascending: true });
    sections = (secs || []).map((s: any) => ({ id: s.id, pageId: s.page_id, type: s.type, order: s.order, props: s.props || {}, createdAt: s.created_at }));
  } else {
    page = await localDb.getPageBySlug(slug);
    if (!page) return notFound();
    sections = await localDb.listSections(page.id);
  }

  return (
    <>
      {page?.design?.importedTemplateCss && (
        <Script
          id={`imported-template-css-${page.id}`}
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `;(function(){try{var href=${JSON.stringify(page.design.importedTemplateCss)}; if(!document.querySelector('link[data-imported-template][href="'+href+'"]')){var l=document.createElement('link'); l.rel='stylesheet'; l.href=href; l.setAttribute('data-imported-template','${page.id}'); document.head.appendChild(l);}}catch(e){} })();`,
          }}
        />
      )}
      <Navbar />
      <main className="min-h-[70vh] bg-white">
        {sections.length === 0 ? (
          <div className="mx-auto max-w-3xl px-4 py-20 text-center">
            <h1 className="text-3xl font-semibold text-slate-900">{page.name}</h1>
            <p className="mt-4 text-slate-600">This page has no sections yet. Create sections in the admin to add content.</p>
          </div>
        ) : (
          <div>
            {sections.map((s) => (
              <SectionRenderer key={s.id} section={s} />
            ))}
          </div>
        )}
      </main>
      <footer className="border-t bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-slate-600">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="font-semibold text-slate-900">WECLEARN</div>
            <div>© {new Date().getFullYear()} WECLEARN. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </>
  );
}
