"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';

type PageRow = { id: string; name: string; slug: string; status: string; updatedAt?: string; updated_at?: string };

export default function PagesList() {
  const [pages, setPages] = useState<PageRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetch('/api/admin/pages')
      .then((res) => res.json())
      .then((data) => {
        if (!mounted) return;
        if (data.error) setError(data.error);
        else setPages(data.pages || []);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err.message || String(err));
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Pages</h1>
        <Link href="/admin/pages/new" className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
          Create Page
        </Link>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4">
        {loading && <div className="text-gray-500">Loading...</div>}
        {error && <div className="text-red-600">{error}</div>}

        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto">
              <thead>
                <tr className="text-left text-sm text-gray-500">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3">&nbsp;</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((p) => (
                  <tr key={p.id} className="border-t">
                    <td className="px-4 py-3 align-top">
                      <div className="font-medium text-gray-800">{p.name}</div>
                    </td>
                    <td className="px-4 py-3 align-top text-sm text-gray-600">{p.slug}</td>
                    <td className="px-4 py-3 align-top text-sm text-gray-600">{p.status}</td>
                    <td className="px-4 py-3 align-top text-sm text-gray-500">{new Date(p.updated_at || p.updatedAt || Date.now()).toLocaleString()}</td>
                    <td className="px-4 py-3 align-top text-right">
                      <div className="flex items-center justify-end gap-3">
                        <a href={`/${p.slug}`} target="_blank" rel="noreferrer" className="text-sm text-gray-600 hover:underline">
                          View
                        </a>
                        <Link href={`/admin/pages/${p.id}/edit`} className="text-sm text-blue-600 hover:underline">
                          Edit
                        </Link>
                        <button
                          className="text-sm text-gray-700 hover:underline"
                          disabled={duplicatingId === p.id}
                          onClick={async () => {
                            try {
                              setDuplicatingId(p.id);
                              // try a copy slug, fall back to timestamped slug on conflict
                              const baseSlug = p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                              let slug = baseSlug + '-copy';
                              let name = `Copy of ${p.name}`;
                              const res = await fetch('/api/admin/pages', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ name, slug }),
                              });
                              const data = await res.json().catch(() => ({}));
                              if (!res.ok) {
                                // if slug conflict, try unique slug
                                if (data?.error && /slug/i.test(String(data.error))) {
                                  slug = baseSlug + '-copy-' + Date.now().toString().slice(-4);
                                  const r2 = await fetch('/api/admin/pages', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ name, slug }),
                                  });
                                  const data2 = await r2.json().catch(() => ({}));
                                  if (!r2.ok) throw new Error(data2?.error || r2.statusText || 'Failed to duplicate page');
                                  // success
                                  const newPage = data2.page || data2;
                                  setPages((prev) => [newPage, ...prev]);
                                  toast.showToast('Page duplicated', 'success');
                                  router.push(`/admin/pages/${newPage.id}/edit`);
                                } else {
                                  throw new Error(data?.error || res.statusText || 'Failed to duplicate page');
                                }
                              } else {
                                const newPage = data.page || data;
                                setPages((prev) => [newPage, ...prev]);
                                toast.showToast('Page duplicated', 'success');
                                router.push(`/admin/pages/${newPage.id}/edit`);
                              }
                            } catch (err: any) {
                              toast.showToast('Duplicate failed: ' + (err?.message || String(err)), 'error');
                            } finally {
                              setDuplicatingId(null);
                            }
                          }}
                        >
                          {duplicatingId === p.id ? 'Duplicating…' : 'Duplicate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pages.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-gray-500">
                      No pages yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
