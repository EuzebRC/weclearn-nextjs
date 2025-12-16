'use client';

import { useState } from 'react';

export default function PaidCourseLeadForm({ courseId, courseTitle }: { courseId: number; courseTitle: string }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const payload = {
      courseId,
      name: String(form.get('name') ?? ''),
      email: String(form.get('email') ?? ''),
      phone: String(form.get('phone') ?? ''),
      message: String(form.get('message') ?? ''),
    };
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => null);
        throw new Error(j?.error ?? 'Failed');
      }
      setDone(true);
    } catch (err: any) {
      setError(err?.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold">Payments are not activated yet</p>
      <p className="mt-1 text-sm text-slate-600">
        Fill this form and we’ll contact you about <span className="font-semibold text-slate-900">{courseTitle}</span>.
      </p>

      {done ? (
        <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
          Thanks! We saved your request and will contact you soon.
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-4 grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input name="name" required placeholder="Full name" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
            <input name="email" required type="email" placeholder="Email" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
          </div>
          <input name="phone" placeholder="Phone (optional)" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
          <textarea name="message" rows={3} placeholder="Message (optional)" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
          {error && <div className="text-sm text-red-600">{error}</div>}
          <button disabled={loading} className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">
            {loading ? 'Submitting…' : 'Submit'}
          </button>
        </form>
      )}
    </div>
  );
}
