'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { certCategories } from '@/data/certCategories';
import SearchBar from './SearchBar';
import { useSession, signOut } from 'next-auth/react';

function classNames(...xs: Array<string | false | undefined>) {
  return xs.filter(Boolean).join(' ');
}

export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session as any)?.role;

  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeCat, setActiveCat] = useState(certCategories[0].id);
  const megaRef = useRef<HTMLDivElement | null>(null);

  const active = useMemo(
    () => certCategories.find((c) => c.id === activeCat) ?? certCategories[0],
    [activeCat],
  );

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!megaRef.current) return;
      if (!megaRef.current.contains(e.target as Node)) setMegaOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMegaOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    // close menus on route change
    setOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b bg-white/85 backdrop-blur supports-[backdrop-filter]:bg-white/65">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 lg:gap-5">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
            W
          </span>
          <span className="hidden sm:block">WECLEARN</span>
        </Link>

        {/* Udemy-like category button */}
        <div className="relative hidden lg:block" ref={megaRef}>
          <button
            type="button"
            onClick={() => setMegaOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium hover:bg-slate-50"
            aria-haspopup="menu"
            aria-expanded={megaOpen}
          >
            All Certifications
            <span className="text-slate-500">▾</span>
          </button>

          {megaOpen && (
            <div
              role="menu"
              className="absolute left-0 mt-3 w-[760px] overflow-hidden rounded-2xl border bg-white shadow-xl"
            >
              <div className="grid grid-cols-[260px_1fr]">
                <div className="border-r bg-slate-50 p-3">
                  <p className="px-3 pb-2 text-xs font-semibold text-slate-500">Categories</p>
                  <div className="space-y-1">
                    {certCategories.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onMouseEnter={() => setActiveCat(c.id)}
                        onFocus={() => setActiveCat(c.id)}
                        onClick={() => setActiveCat(c.id)}
                        className={classNames(
                          'flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm',
                          activeCat === c.id ? 'bg-white shadow-sm' : 'hover:bg-white/70'
                        )}
                      >
                        <span className="font-medium">{c.name}</span>
                        <span className="text-slate-400">›</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <h3 className="text-lg font-semibold">{active.name}</h3>
                      <p className="mt-1 text-sm text-slate-600">{active.description}</p>
                    </div>
                    <Link
                      href="/courses"
                      className="shrink-0 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
                    >
                      View all
                    </Link>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {active.featured.map((f) => (
                      <Link
                        key={f.href}
                        href={f.href}
                        className="rounded-2xl border p-4 transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <p className="font-semibold">{f.title}</p>
                        <p className="mt-1 text-sm text-slate-600">{f.blurb}</p>
                      </Link>
                    ))}
                  </div>

                  <div className="mt-4 text-xs text-slate-500">
                    Tip: use the search bar to find courses instantly.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search */}
        <div className="flex-1">
          <SearchBar />
        </div>

        {/* Right side actions */}
        <nav className="hidden items-center gap-3 lg:flex">
          <Link
            href="/courses"
            className={classNames(
              'rounded-full px-3 py-2 text-sm font-medium hover:bg-slate-50',
              pathname.startsWith('/courses') && 'bg-slate-50'
            )}
          >
            Courses
          </Link>

          {!session?.user ? (
            <>
              <Link href="/account/login" className="rounded-full px-3 py-2 text-sm font-semibold hover:bg-slate-50">
                Log in
              </Link>
              <Link href="/account/register" className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:opacity-90">
                Sign up
              </Link>
            </>
          ) : (
            <>
              {role === 'admin' && (
                <Link href="/admin" className="rounded-full px-3 py-2 text-sm font-semibold hover:bg-slate-50">
                  Admin
                </Link>
              )}
              <button onClick={() => signOut({ callbackUrl: '/' })} className="rounded-full px-3 py-2 text-sm font-semibold hover:bg-slate-50">
                Sign out
              </button>
            </>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-xl border p-2 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Open menu"
        >
          ☰
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="border-t bg-white lg:hidden">
          <div className="mx-auto max-w-7xl px-4 py-3">
            <details className="group rounded-xl border">
              <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold">
                All Certifications <span className="float-right text-slate-500 group-open:rotate-180">▾</span>
              </summary>
              <div className="border-t p-3">
                {certCategories.map((c) => (
                  <Link key={c.id} href="/courses" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50">
                    {c.name}
                  </Link>
                ))}
              </div>
            </details>

            <div className="mt-3 grid gap-2">
              <Link href="/courses" className="rounded-xl border px-4 py-3 text-sm font-semibold">
                Courses
              </Link>

              {!session?.user ? (
                <>
                  <Link href="/account/login" className="rounded-xl border px-4 py-3 text-sm font-semibold">
                    Log in
                  </Link>
                  <Link href="/account/register" className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white">
                    Sign up
                  </Link>
                </>
              ) : (
                <>
                  {role === 'admin' && (
                    <Link href="/admin" className="rounded-xl border px-4 py-3 text-sm font-semibold">
                      Admin
                    </Link>
                  )}
                  <button onClick={() => signOut({ callbackUrl: '/' })} className="rounded-xl border px-4 py-3 text-left text-sm font-semibold">
                    Sign out
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
