"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { normalizeSlug } from "@/lib/slug";

export default function NewPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [auto, setAuto] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (auto) setSlug(normalizeSlug(name || ''));
  }, [name, auto]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/admin/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, slug }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to create page');
        setLoading(false);
        return;
      }
      const id = data.page?.id;
      if (id) router.push(`/admin/pages/${id}/edit`);
      else setError('Missing page id in response');
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Create Page</h1>
        <Link href="/admin/pages" className="inline-flex items-center rounded-md border px-3 py-1 text-sm">Back to Pages</Link>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <form onSubmit={handleSubmit} className="max-w-2xl space-y-4">
          {error && <div className="text-red-600">{error}</div>}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-md border px-3 py-2" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Slug</label>
            <div className="flex gap-2">
              <input value={slug} onChange={(e) => { setSlug(e.target.value); setAuto(false); }} className="w-full rounded-md border px-3 py-2" />
              <button type="button" onClick={() => { setSlug(normalizeSlug(name)); setAuto(true); }} className="rounded-md border px-3 py-2 text-sm">Auto</button>
            </div>
            <p className="mt-1 text-sm text-gray-500">Lowercase kebab-case only. Example: <code>about-us</code></p>
          </div>

          <div className="flex items-center gap-3">
            <button disabled={loading} className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">{loading ? 'Creating...' : 'Create'}</button>
            <Link href="/admin/pages" className="text-sm text-gray-600">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
