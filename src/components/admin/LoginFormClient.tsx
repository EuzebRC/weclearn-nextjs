"use client";
import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';

export default function LoginFormClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp?.get('next') ?? '/admin';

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
      callbackUrl: next,
    });

    setLoading(false);
    if (res?.error) setError('Invalid credentials (or not an admin)');
    else router.push(next);
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-3">
      <input
        name="email"
        type="email"
        required
        placeholder="Email"
        className="rounded-2xl border border-white/30 bg-white/20 px-4 py-3 text-sm text-white outline-none placeholder:text-white/70 focus:ring-2 focus:ring-white/30"
      />
      <input
        name="password"
        type="password"
        required
        placeholder="Password"
        className="rounded-2xl border border-white/30 bg-white/20 px-4 py-3 text-sm text-white outline-none placeholder:text-white/70 focus:ring-2 focus:ring-white/30"
      />

      {error && <div className="text-sm text-red-200">{error}</div>}

      <button
        disabled={loading}
        className="mt-1 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 disabled:opacity-70"
      >
        {loading && (
          <svg className="h-4 w-4 animate-spin text-slate-700" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
            <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="4" className="opacity-75" />
          </svg>
        )}
        {loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
