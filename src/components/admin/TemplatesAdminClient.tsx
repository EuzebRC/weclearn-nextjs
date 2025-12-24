"use client";
import React, { useEffect, useState } from 'react';

type Template = { id: string; name: string; type: string; props: any; thumbnail?: string; cssHref?: string };

export default function TemplatesAdminClient() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<Template | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/templates');
      const json = await res.json();
      setTemplates(json.templates || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function openEdit(t: Template) {
    setEditing({ ...t });
  }

  function closeEdit() {
    setEditing(null);
  }

  async function saveEdit() {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/templates/${editing.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editing.name, thumbnail: editing.thumbnail, cssHref: editing.cssHref, props: editing.props }),
      });
      const json = await res.json();
      if (json.template) {
        setTemplates((prev) => prev.map((p) => (p.id === json.template.id ? json.template : p)));
        closeEdit();
      } else {
        console.error('Failed saving template', json);
        alert('Failed to save template');
      }
    } catch (e) {
      console.error(e);
      alert('Failed to save template');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Templates</h2>
        <a className="rounded bg-blue-600 text-white px-3 py-2" href="/admin/templates/new">New Template</a>
      </div>
      {loading && <div>Loading…</div>}
      <div className="grid grid-cols-3 gap-4">
        {templates.map((t) => (
          <div key={t.id} className="border rounded p-3 bg-white">
            {t.thumbnail && <img src={t.thumbnail} alt={`${t.name} thumb`} className="w-full h-36 object-cover rounded mb-2" />}
            <div className="font-semibold">{t.name}</div>
            <div className="text-xs text-slate-500">{t.type}</div>
            <div className="mt-3 flex gap-2">
              <button className="px-2 py-1 rounded border" onClick={() => window.open(`/admin/pages/new?template=${t.id}`, '_blank')}>Use</button>
              <button className="px-2 py-1 rounded border" onClick={() => openEdit(t)}>Edit</button>
              <button className="px-2 py-1 rounded border" onClick={() => window.open(t.cssHref || '#', '_blank')}>CSS</button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-[720px] bg-white rounded p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Edit Template</h3>
              <button onClick={closeEdit} className="text-sm">Close</button>
            </div>
            <div>
              <label className="block text-xs text-slate-600">Name</label>
              <input className="mt-1 w-full rounded border px-2 py-1" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              <label className="block text-xs text-slate-600 mt-3">Thumbnail URL</label>
              <input className="mt-1 w-full rounded border px-2 py-1" value={editing.thumbnail || ''} onChange={(e) => setEditing({ ...editing, thumbnail: e.target.value })} />
              <label className="block text-xs text-slate-600 mt-3">Template CSS href</label>
              <input className="mt-1 w-full rounded border px-2 py-1" value={editing.cssHref || ''} onChange={(e) => setEditing({ ...editing, cssHref: e.target.value })} />
              <label className="block text-xs text-slate-600 mt-3">Props (JSON)</label>
              <textarea className="mt-1 w-full rounded border px-2 py-1 h-40" value={JSON.stringify(editing.props || {}, null, 2)} onChange={(e) => {
                try {
                  const parsed = JSON.parse(e.target.value);
                  setEditing({ ...editing, props: parsed });
                } catch (err) {
                  // ignore parse errors until save
                  setEditing({ ...editing, props: editing.props });
                }
              }} />
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button className="px-3 py-2 rounded border" onClick={closeEdit}>Cancel</button>
              <button className="px-3 py-2 rounded bg-blue-600 text-white" onClick={saveEdit} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
