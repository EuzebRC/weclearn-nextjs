'use client';

import { signIn } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const callbackUrl = sp.get('callbackUrl') ?? '/';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = new FormData(e.currentTarget);
    const res = await signIn('credentials', {
      email: String(form.get('email') ?? ''),
      password: String(form.get('password') ?? ''),
      redirect: false,
      callbackUrl,
    });

    setLoading(false);
    if (res?.error) setError('Invalid credentials');
    else router.push(callbackUrl);
  }

  return (
    <div className="min-h-[75vh] bg-[radial-gradient(800px_circle_at_20%_10%,rgba(59,130,246,0.18),transparent),radial-gradient(800px_circle_at_80%_30%,rgba(99,102,241,0.15),transparent)]">
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-3xl border bg-white/80 p-6 shadow-xl backdrop-blur">
          <h1 className="text-2xl font-bold">Log in</h1>
          <p className="mt-2 text-sm text-slate-600">
            Log in to unlock paid course prices and track enrollments.
          </p>

          <form onSubmit={onSubmit} className="mt-6 grid gap-3">
            <input name="email" type="email" required placeholder="Email" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
            <input name="password" type="password" required placeholder="Password" className="rounded-2xl border px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-200" />
            {error && <div className="text-sm text-red-600">{error}</div>}
            <button disabled={loading} className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-600">
            No account? <Link href="/account/register" className="font-semibold underline">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
