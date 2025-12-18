"use client";
import React, { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { useRouter } from 'next/navigation';
import SectionRenderer from '@/components/SectionRenderer';

type Page = { id: string; name: string; slug: string; status: string };
type Section = { id: string; pageId: string; type: string; order: number; props: any };
type Template = { id: string; name: string; type: string; props: any };

function fetchJson(url: string, opts: RequestInit = {}) {
  return fetch(url, { credentials: 'same-origin', ...opts }).then(async (r) => {
    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(json?.error || r.statusText || 'Request failed');
    return json;
  });
}

export default function PageEditorClient({ id }: { id: string }) {
  const router = useRouter();
  const [page, setPage] = useState<Page | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [importOpen, setImportOpen] = useState(false);
  const toast = useToast();
  const [publishing, setPublishing] = useState(false);
  const [savingSectionId, setSavingSectionId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function uploadImageFile(file: File) {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', 'profile');
      const res = await fetch('/api/admin/upload-image', { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || res.statusText || 'Upload failed');
      return json.url;
    } finally {
      setUploading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function load() {
    try {
      const data = await fetchJson(`/api/admin/pages/${id}`);
      setPage(data.page);
      setSections(data.sections || []);
    } catch (err: any) {
      toast.showToast('Failed to load page: ' + (err?.message || String(err)), 'error');
    }
  }

  async function togglePublish() {
    if (!page) return;
    const newStatus = page.status === 'published' ? 'draft' : 'published';
    setPublishing(true);
    try {
      const res = await fetchJson(`/api/admin/pages/${id}`, { method: 'PATCH', body: JSON.stringify({ status: newStatus }) });
      setPage(res.page);
      toast.showToast(newStatus === 'published' ? 'Page published' : 'Page unpublished', 'success');
    } catch (err: any) {
      toast.showToast('Failed to update status: ' + (err?.message || String(err)), 'error');
    } finally {
      setPublishing(false);
    }
  }

  function defaultPropsFor(type: string) {
    switch (type) {
      case 'heading':
        return { text: 'Heading', align: 'left' };
      case 'paragraph':
        return { text: 'Paragraph body text' };
      case 'image':
        return { src: '/images/brand/placeholder.png', alt: '', align: 'center' };
      case 'twoColumn':
        return { left: 'Left content', right: 'Right content' };
      case 'spacer':
        return { height: 48 };
      case 'hero':
        return { badge: '', title: 'Hero title', subtitle: 'Hero subtitle', primaryCtaText: 'Get started', primaryCtaHref: '#', secondaryCtaText: '', secondaryCtaHref: '', imageSrc: '/images/brand/placeholder.png' };
      case 'testimonialsMarquee':
        return { items: [{ quote: 'Great experience', name: 'A User', role: 'Student', stars: 5 }] };
      default:
        return {};
    }
  }

  async function addSection(type: string, propsOverride: any = null) {
    try {
      const props = propsOverride ?? defaultPropsFor(type);
      const res = await fetchJson(`/api/admin/pages/${id}/sections`, { method: 'POST', body: JSON.stringify({ type, props }) });
      const s: Section = res.section;
      setSections((prev) => [...prev, s].sort((a, b) => a.order - b.order));
      setSelectedId(s.id);
      toast.showToast('Section added', 'success');
    } catch (err: any) {
      toast.showToast('Failed to add section: ' + (err?.message || String(err)), 'error');
    }
  }

  async function moveSection(sectionId: string, direction: 'up' | 'down') {
    try {
      await fetchJson(`/api/admin/pages/${id}/sections/${sectionId}/move`, { method: 'POST', body: JSON.stringify({ direction }) });
      // reload sections
      const data = await fetchJson(`/api/admin/pages/${id}`);
      setSections(data.sections || []);
    } catch (err: any) {
      toast.showToast('Failed to move section: ' + (err?.message || String(err)), 'error');
    }
  }

  async function deleteSection(sectionId: string) {
    if (!confirm('Delete this section?')) return;
    try {
      await fetchJson(`/api/admin/sections/${sectionId}`, { method: 'DELETE' });
      setSections((prev) => prev.filter((s) => s.id !== sectionId));
      if (selectedId === sectionId) setSelectedId(null);
    } catch (err: any) {
      toast.showToast('Failed to delete section: ' + (err?.message || String(err)), 'error');
    }
  }

  function selectSection(sectionId: string) {
    setSelectedId(sectionId);
  }

  const selectedSection = sections.find((s) => s.id === selectedId) ?? null;

  async function saveSection(updatedProps: any) {
    if (!selectedSection) return;
    try {
      setSavingSectionId(selectedSection.id);
      // client-side validations
      // small client-side validation for a couple types
      if (selectedSection.type === 'hero') {
        if (!updatedProps?.title) {
          toast.showToast('Hero title is required', 'error');
          return;
        }
      }
      if (selectedSection.type === 'testimonialsMarquee') {
        // if itemsRaw is present (we store the raw textarea there), parse it
        if (typeof updatedProps.itemsRaw === 'string') {
          try {
            updatedProps.items = JSON.parse(updatedProps.itemsRaw || '[]');
            delete updatedProps.itemsRaw;
          } catch (e: any) {
            toast.showToast('Invalid testimonials JSON', 'error');
            return;
          }
        } else if (typeof updatedProps.items === 'string') {
          try {
            updatedProps.items = JSON.parse(updatedProps.items || '[]');
          } catch (e: any) {
            toast.showToast('Invalid testimonials JSON', 'error');
            return;
          }
        }
      }
      const res = await fetchJson(`/api/admin/sections/${selectedSection.id}`, { method: 'PATCH', body: JSON.stringify({ props: updatedProps }) });
      const updated: Section = res.section;
      setSections((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      toast.showToast('Saved', 'success');
    } catch (err: any) {
      toast.showToast('Failed to save: ' + (err?.message || String(err)), 'error');
    } finally {
      setSavingSectionId(null);
    }
  }

  async function openImport() {
    try {
      const res = await fetchJson('/api/admin/templates');
      setTemplates(res.templates || []);
      setImportOpen(true);
    } catch (err: any) {
      toast.showToast('Failed to load templates: ' + (err?.message || String(err)), 'error');
    }
  }

  async function importTemplate(t: Template) {
    try {
      const res = await fetchJson(`/api/admin/pages/${id}/sections`, { method: 'POST', body: JSON.stringify({ type: t.type, props: t.props }) });
      setSections((prev) => [...prev, res.section].sort((a, b) => a.order - b.order));
      setImportOpen(false);
    } catch (err: any) {
      toast.showToast('Failed to import template: ' + (err?.message || String(err)), 'error');
    }
  }

  function renderEditForm() {
    if (!selectedSection) return <div className="p-4">Select a section to edit</div>;
    const { type, props } = selectedSection;
    const [local, setLocal] = useState<any>(props);

    // local state needs to reset when selectedSection changes
    useEffect(() => setLocal(props), [selectedSection]);

    function setField(path: string, value: any) {
      setLocal((prev: any) => ({ ...prev, [path]: value }));
    }

    if (type === 'heading') {
      return (
        <div className="p-4">
          <label className="block text-sm font-medium">Text</label>
          <input value={local?.text || ''} onChange={(e) => setField('text', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium mt-3">Align</label>
          <select value={local?.align || 'left'} onChange={(e) => setField('align', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={() => saveSection(local)}>Save</button>
            <button className="rounded border px-3 py-1" onClick={() => setLocal(props)}>Reset</button>
          </div>
        </div>
      );
    }

    if (type === 'paragraph') {
      return (
        <div className="p-4">
          <label className="block text-sm font-medium">Text</label>
          <textarea value={local?.text || ''} onChange={(e) => setField('text', e.target.value)} className="mt-1 w-full rounded border px-2 py-1 h-40" />
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={() => saveSection(local)}>Save</button>
          </div>
        </div>
      );
    }

    if (type === 'image') {
      return (
        <div className="p-4">
          <label className="block text-sm font-medium">Image Src</label>
          <div className="flex gap-2">
            <input value={local?.src || ''} onChange={(e) => setField('src', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            <label className="inline-flex items-center gap-2 cursor-pointer rounded border px-2 py-1 bg-white">
              <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  const url = await uploadImageFile(f);
                  setField('src', url);
                  toast.showToast('Image uploaded', 'success');
                } catch (err: any) {
                  toast.showToast('Upload failed: ' + (err?.message || String(err)), 'error');
                }
              }} />
              {uploading ? 'Uploading…' : 'Upload'}
            </label>
          </div>
          <label className="block text-sm font-medium mt-3">Alt</label>
          <input value={local?.alt || ''} onChange={(e) => setField('alt', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium mt-3">Align</label>
          <select value={local?.align || 'center'} onChange={(e) => setField('align', e.target.value)} className="mt-1 w-full rounded border px-2 py-1">
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
          </select>
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" disabled={savingSectionId === selectedSection?.id} onClick={() => saveSection(local)}>{savingSectionId === selectedSection?.id ? 'Saving…' : 'Save'}</button>
          </div>
        </div>
      );
    }

    if (type === 'hero') {
      return (
        <div className="p-4 space-y-3">
          <label className="block text-sm font-medium">Badge</label>
          <input value={local?.badge || ''} onChange={(e) => setField('badge', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium">Title</label>
          <input value={local?.title || ''} onChange={(e) => setField('title', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium">Subtitle</label>
          <textarea value={local?.subtitle || ''} onChange={(e) => setField('subtitle', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium">Primary CTA Text</label>
          <input value={local?.primaryCtaText || ''} onChange={(e) => setField('primaryCtaText', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium">Primary CTA Href</label>
          <input value={local?.primaryCtaHref || ''} onChange={(e) => setField('primaryCtaHref', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
          <label className="block text-sm font-medium">Image Src</label>
          <div className="flex gap-2">
            <input value={local?.imageSrc || ''} onChange={(e) => setField('imageSrc', e.target.value)} className="mt-1 w-full rounded border px-2 py-1" />
            <label className="inline-flex items-center gap-2 cursor-pointer rounded border px-2 py-1 bg-white">
              <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  const url = await uploadImageFile(f);
                  setField('imageSrc', url);
                  toast.showToast('Image uploaded', 'success');
                } catch (err: any) {
                  toast.showToast('Upload failed: ' + (err?.message || String(err)), 'error');
                }
              }} />
              {uploading ? 'Uploading…' : 'Upload'}
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" disabled={savingSectionId === selectedSection?.id} onClick={() => saveSection(local)}>{savingSectionId === selectedSection?.id ? 'Saving…' : 'Save'}</button>
          </div>
        </div>
      );
    }

    if (type === 'testimonialsMarquee') {
      return (
        <div className="p-4">
          <label className="block text-sm font-medium">Testimonials (JSON)</label>
          <textarea
            value={local?.itemsRaw ?? JSON.stringify(local?.items || [], null, 2)}
            onChange={(e) => setField('itemsRaw', e.target.value)}
            className="mt-1 w-full rounded border px-2 py-1 h-40"
          />
          <div className="mt-4 flex gap-2">
            <button className="rounded bg-blue-600 px-3 py-1 text-white" onClick={() => saveSection(local)}>Save</button>
          </div>
        </div>
      );
    }

    // default editor: dump props JSON
    return (
      <div className="p-4">
        <label className="block text-sm font-medium">Props (JSON)</label>
        <textarea value={JSON.stringify(local || {}, null, 2)} onChange={(e) => setField('raw', e.target.value)} className="mt-1 w-full rounded border px-2 py-1 h-40" />
        <div className="mt-4 flex gap-2">
          <button
            className="rounded bg-blue-600 px-3 py-1 text-white"
            onClick={() => {
              try {
                const parsed = JSON.parse((local && (local.raw ? local.raw : JSON.stringify(local)) as any) as string);
                saveSection(parsed);
              } catch (e: any) {
                toast.showToast('Invalid JSON', 'error');
              }
            }}
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <a className="text-sm font-semibold" href={page ? `/${page.slug}` : '#'} target="_blank" rel="noreferrer">View page</a>
          <button className="rounded border px-3 py-1 text-sm" onClick={() => openImport()}>Import Template</button>
        </div>
        <div className="flex items-center gap-3">
          <div>
            <span className="text-sm mr-2">Status: </span>
            <span className={`text-sm font-semibold ${page?.status === 'published' ? 'text-green-600' : 'text-slate-600'}`}>{page?.status ?? '—'}</span>
          </div>
          <button
            type="button"
            className={`rounded px-3 py-1 text-sm ${page?.status === 'published' ? 'bg-yellow-500 text-white' : 'bg-green-600 text-white'} ${publishing ? 'opacity-70 cursor-not-allowed' : ''}`}
            onClick={togglePublish}
            disabled={!page || publishing}
          >
            {publishing ? (page?.status === 'published' ? 'Unpublishing…' : 'Publishing…') : (page?.status === 'published' ? 'Unpublish' : 'Publish')}
          </button>
          <button className="rounded border px-3 py-1 text-sm" onClick={() => { toast.showToast('Autosaved to server after each change', 'info'); }}>Save</button>
        </div>
      </div>

      <div className="flex flex-1">
        {/* Left sidebar */}
        <aside className="w-56 border-r bg-slate-50 p-3">
          <div className="space-y-2">
            <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('heading')}>+ Heading</button>
            <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('paragraph')}>+ Paragraph</button>
            <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('image')}>+ Image</button>
            <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('twoColumn')}>+ Two Column</button>
            <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('spacer')}>+ Spacer</button>
            <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('testimonialsMarquee')}>+ Testimonials</button>
            <button className="w-full rounded bg-white px-2 py-2 text-left" onClick={() => addSection('hero')}>+ Hero</button>
          </div>
        </aside>

        {/* Canvas */}
        <main className="flex-1 p-6">
          <div className="space-y-6">
            {sections.length === 0 && <div className="text-slate-500">No sections yet — add one from the left.</div>}
            {sections.map((s) => (
              <div key={s.id} className="rounded border bg-white shadow-sm">
                <div className="flex items-center justify-between px-3 py-2">
                  <div className="flex items-center gap-3">
                    <div className="text-xs font-semibold uppercase text-slate-500">{s.type}</div>
                    <div className="text-sm text-slate-700">{s.props?.title || s.props?.text || ''}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="text-sm rounded border px-2 py-1" onClick={() => moveSection(s.id, 'up')}>↑</button>
                    <button className="text-sm rounded border px-2 py-1" onClick={() => moveSection(s.id, 'down')}>↓</button>
                    <button className="text-sm rounded border px-2 py-1" onClick={() => selectSection(s.id)}>Edit</button>
                    <button className="text-sm rounded border px-2 py-1 text-red-600" onClick={() => deleteSection(s.id)}>Delete</button>
                  </div>
                </div>
                <div className="p-4">
                  <SectionRenderer section={s} />
                </div>
              </div>
            ))}
          </div>
        </main>

        {/* Right panel */}
        <aside className="w-96 border-l bg-white">
          <div className="p-3">
            <h3 className="text-sm font-semibold">Inspector</h3>
            <div className="mt-3">{renderEditForm()}</div>
          </div>
        </aside>
      </div>

      {/* Import modal */}
      {importOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
          <div className="w-[900px] rounded bg-white p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Import Template</h4>
              <button className="text-sm" onClick={() => setImportOpen(false)}>Close</button>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {templates.length === 0 && <div className="col-span-3 text-slate-500">No templates</div>}
              {templates.map((t) => (
                <div key={t.id} className="rounded border p-3">
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-xs text-slate-500">{t.type}</div>
                  <div className="mt-2 flex gap-2">
                    <button className="rounded bg-blue-600 px-2 py-1 text-white text-sm" onClick={() => importTemplate(t)}>Import</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
