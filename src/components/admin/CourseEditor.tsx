'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Course = {
  id?: number;
  title: string;
  slug: string;
  description: string;
  description_short: string;
  description_long: string;
  image_profile?: string;
  image_background?: string;
  video_intro?: string;
  skills?: string[];
  category: string;
  level: string;
  is_paid: number;
  price_cents: number;
  currency: string;
  status: string;
};

export default function CourseEditor({ initial }: { initial: Course }) {
  const router = useRouter();
  const [c, setC] = useState<Course>(initial);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [newSkill, setNewSkill] = useState('');

  async function save() {
    setSaving(true);
    setErr(null);
    const payload = {
      ...c,
      // Ensure server receives numeric value
      is_paid: Number(c.is_paid ?? 0),
      price_cents: Number(c.price_cents || 0),
    };

    const res = await fetch('/api/admin/courses', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      // include same-origin credentials to ensure cookie/session is sent
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!res.ok) {
      const j = await res.json().catch(() => null);
      const message = j?.error ? (j?.details ? `${j.error}: ${j.details}` : j.error) : 'Failed to save';
      setErr(message);
      return;
    }
    router.push('/admin/courses');
    router.refresh();
  }

  async function remove() {
    if (!c.id) return;
    if (!confirm('Delete this course?')) return;
    const res = await fetch(`/api/admin/courses?id=${c.id}`, { method: 'DELETE' });
    if (res.ok) {
      router.push('/admin/courses');
      router.refresh();
    }
  }

  async function uploadImage(type: 'profile' | 'background') {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);
      
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      
      if (res.ok) {
        const { url } = await res.json();
        if (type === 'profile') {
          setC({ ...c, image_profile: url });
        } else {
          setC({ ...c, image_background: url });
        }
      } else {
        setErr('Failed to upload image');
      }
    };
    input.click();
  }

  async function uploadVideo() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = async (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/upload-video', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const { url } = await res.json();
        setC({ ...c, video_intro: url });
      } else {
        setErr('Failed to upload video');
      }
    };
    input.click();
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        {/* Main content */}
        <div className="rounded-3xl border bg-white p-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-600">Title</label>
              <input
                value={c.title}
                onChange={(e) => setC({ ...c, title: e.target.value })}
                className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Slug</label>
              <input
                value={c.slug}
                onChange={(e) => setC({ ...c, slug: e.target.value })}
                className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                placeholder="e.g. pmp"
              />
            </div>
          </div>

          <div className="mt-3">
            <label className="text-xs font-semibold text-slate-600">Main Description</label>
            <textarea
              value={c.description}
              onChange={(e) => setC({ ...c, description: e.target.value })}
              rows={6}
              className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
              placeholder="This description shows on the course page."
            />
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-600">Short Description</label>
              <textarea
                value={c.description_short}
                onChange={(e) => setC({ ...c, description_short: e.target.value })}
                rows={4}
                className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                placeholder="Brief overview (will show as list item)"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Course Overview (long description)</label>
              <textarea
                value={c.description_long}
                onChange={(e) => setC({ ...c, description_long: e.target.value })}
                rows={4}
                className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                placeholder="Optional: Detailed course overview shown on the program page"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs font-semibold text-slate-600">Skills Covered (ordered)</label>
            <div className="mt-2 space-y-2">
              {(c.skills ?? []).map((s, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="flex-1 rounded-2xl border px-3 py-2 text-sm">{s}</div>
                  <button
                    onClick={() => setC({ ...c, skills: (c.skills ?? []).filter((_, i) => i !== idx) })}
                    className="rounded-full border px-3 py-1 text-xs font-semibold"
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div className="flex gap-2">
                <input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  className="flex-1 rounded-2xl border px-3 py-2 text-sm outline-none"
                  placeholder="Add a skill, e.g. Leadership skills"
                />
                <button
                  onClick={() => {
                    if (!newSkill.trim()) return;
                    setC({ ...c, skills: [...(c.skills ?? []), newSkill.trim()] });
                    setNewSkill('');
                  }}
                  className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                >
                  Add
                </button>
              </div>
            </div>
          </div>

          {err && <div className="mt-3 text-sm text-red-600">{err}</div>}

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={save}
              disabled={saving}
              className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            {c.id && (
              <button onClick={remove} className="rounded-full border px-6 py-3 text-sm font-semibold hover:bg-slate-50">
                Delete
              </button>
            )}
            <button onClick={() => router.push('/admin/courses')} className="rounded-full border px-6 py-3 text-sm font-semibold hover:bg-slate-50">
              Cancel
            </button>
          </div>
        </div>

        {/* Media section */}
        <div className="rounded-3xl border bg-white p-6">
          <h3 className="text-sm font-semibold">Media</h3>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-slate-600">Course Profile Picture</label>
              <div className="mt-2 rounded-2xl border-2 border-dashed border-slate-300 p-4">
                {c.image_profile ? (
                  <div className="space-y-2">
                    <img 
                      src={c.image_profile} 
                      alt="Profile" 
                      className="h-32 w-full rounded-xl object-cover"
                    />
                    <button
                      onClick={() => uploadImage('profile')}
                      className="w-full rounded-full border px-4 py-2 text-xs font-semibold hover:bg-slate-50"
                    >
                      Change Image
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => uploadImage('profile')}
                    className="w-full rounded-full bg-slate-100 px-4 py-6 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                  >
                    + Upload Profile Picture
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600">Course Background Picture</label>
              <div className="mt-2 rounded-2xl border-2 border-dashed border-slate-300 p-4">
                {c.image_background ? (
                  <div className="space-y-2">
                    <img 
                      src={c.image_background} 
                      alt="Background" 
                      className="h-32 w-full rounded-xl object-cover"
                    />
                    <button
                      onClick={() => uploadImage('background')}
                      className="w-full rounded-full border px-4 py-2 text-xs font-semibold hover:bg-slate-50"
                    >
                      Change Image
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => uploadImage('background')}
                    className="w-full rounded-full bg-slate-100 px-4 py-6 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                  >
                    + Upload Background Picture
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label className="text-xs font-semibold text-slate-600">Introduction Video URL</label>
            <div className="mt-1 flex flex-col gap-2">
              <textarea
                value={c.video_intro || ''}
                onChange={(e) => setC({ ...c, video_intro: e.target.value })}
                className="flex-1 rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                placeholder={'You can paste a YouTube/Vimeo URL, an embed iframe (paste the full <iframe>...</iframe> markup), or upload a video.'}
                rows={2}
              />
              <button
                onClick={uploadVideo}
                className="rounded-2xl border px-4 py-2 text-sm font-semibold hover:bg-slate-50"
              >
                Upload Video
              </button>
            </div>
            {c.video_intro && (() => {
              const raw = (c.video_intro || '').trim();
              const lower = raw.toLowerCase();
              const isFile = raw.startsWith('/uploads') || /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/.test(lower);

              function toEmbed(src: string) {
                try {
                  const u = new URL(src);
                  // YouTube watch -> embed
                  if (u.hostname.includes('youtube.com') && u.searchParams.get('v')) {
                    return `https://www.youtube.com/embed/${u.searchParams.get('v')}?rel=0`;
                  }
                  // youtu.be short link
                  if (u.hostname === 'youtu.be') {
                    const id = u.pathname.split('/').filter(Boolean)[0];
                    return id ? `https://www.youtube.com/embed/${id}?rel=0` : src;
                  }
                  // Vimeo
                  if (u.hostname.includes('vimeo.com')) {
                    const id = u.pathname.split('/').filter(Boolean)[0];
                    return id ? `https://player.vimeo.com/video/${id}` : src;
                  }
                } catch (e) {
                  // not a valid URL
                }
                return src;
              }

              if (!raw) return null;

              // If admin pasted raw iframe markup, render it directly
              if (raw.includes('<iframe')) {
                return (
                  <div className="mt-2 rounded-2xl overflow-hidden" dangerouslySetInnerHTML={{ __html: raw }} />
                );
              }

              if (isFile) {
                return (
                  <div className="mt-2 rounded-2xl overflow-hidden">
                    <video controls className="w-full h-52 rounded-xl object-cover" src={raw} />
                  </div>
                );
              }

              const embedSrc = toEmbed(raw);
              return (
                <div className="mt-2 rounded-2xl overflow-hidden">
                  <iframe
                    width="100%"
                    height="200"
                    src={embedSrc}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="rounded-xl"
                  />
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border bg-white p-6">
        <h3 className="text-sm font-semibold">Publishing</h3>

        <div className="mt-4 grid gap-3">
          <div>
            <label className="text-xs font-semibold text-slate-600">Category</label>
            <input
              value={c.category}
              onChange={(e) => setC({ ...c, category: e.target.value })}
              className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Level</label>
            <input
              value={c.level}
              onChange={(e) => setC({ ...c, level: e.target.value })}
              className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
            />
          </div>

          <div className="flex items-center justify-between rounded-2xl border px-4 py-3">
            <div>
              <div className="text-xs font-semibold text-slate-600">Paid course</div>
              <div className="text-xs text-slate-500">If payments are disabled, users can submit the request form.</div>
            </div>
            <input
              type="checkbox"
              checked={!!c.is_paid}
              onChange={(e) => setC({ ...c, is_paid: e.target.checked ? 1 : 0 })}
              className="h-5 w-5"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-600">Currency</label>
              <input
                value={c.currency}
                onChange={(e) => setC({ ...c, currency: e.target.value })}
                className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">Price (cents)</label>
              <input
                type="number"
                value={c.price_cents}
                onChange={(e) => setC({ ...c, price_cents: Number(e.target.value) })}
                className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600">Status</label>
            <select
              value={c.status}
              onChange={(e) => setC({ ...c, status: e.target.value })}
              className="mt-1 w-full rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200"
            >
              <option value="draft">draft</option>
              <option value="published">published</option>
            </select>
          </div>

          <a
            href={`/courses/${c.slug}`}
            className="rounded-full border px-4 py-2 text-center text-sm font-semibold hover:bg-slate-50"
            target="_blank"
          >
            Preview public page
          </a>
        </div>
      </div>
    </div>
  );
}
