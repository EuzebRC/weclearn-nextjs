'use client';

import Image from 'next/image';
import { signIn } from 'next-auth/react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLoginPage() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get('next') ?? '/admin';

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
    <div className="relative min-h-screen overflow-hidden">
      <Image
        src="/admin-login-bg.png"
        alt=""
        fill
        className="object-cover"
        priority
      />
      <div className="absolute inset-0 bg-slate-900/35" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/25 bg-white/15 p-6 shadow-2xl backdrop-blur-xl">
          <h1 className="text-2xl font-bold text-white">Admin login</h1>
          <p className="mt-2 text-sm text-white/80">
            Sign in to manage courses, pages, menus, widgets, and templates.
          </p>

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
              className="mt-1 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 disabled:opacity-70"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-5 text-xs text-white/70">
            Tip: create your first admin using the seed script in the documentation.
          </div>
        </div>
      </div>
    </div>
  );
}
