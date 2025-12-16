'use client';

import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const payload = {
      name: String(form.get('name') ?? ''),
      email: String(form.get('email') ?? ''),
      password: String(form.get('password') ?? ''),
    };

    const res = await fetch('/api/account/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => null);
      setError(j?.error ?? 'Failed to register');
      return;
    }

    // auto-login
    await signIn('credentials', { email: payload.email, password: payload.password, callbackUrl: '/' });
    router.push('/');
  }

  return (
    <div className="min-h-[75vh] bg-[radial-gradient(800px_circle_at_20%_10%,rgba(59,130,246,0.18),transparent),radial-gradient(800px_circle_at_80%_30%,rgba(99,102,241,0.15),transparent)]">
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-3xl border bg-white/80 p-6 shadow-xl backdrop-blur">
          <h1 className="text-2xl font-bold">Create account</h1>
          <p className="mt-2 text-sm text-slate-600">
            Enroll in free courses, unlock pricing, and track your learning.
          </p>

          <form onSubmit={onSubmit} className="mt-6 grid gap-3">
            <input name="name" placeholder="Full name" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
            <input name="email" type="email" required placeholder="Email" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
            <input name="password" type="password" required minLength={6} placeholder="Password (min 6 chars)" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
            {error && <div className="text-sm text-red-600">{error}</div>}
            <button disabled={loading} className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">
              {loading ? 'Creating…' : 'Create account'}
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-600">
            Already have an account? <Link href="/account/login" className="font-semibold underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
