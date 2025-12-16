'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type Suggestion = { label: string; href: string; meta?: string };

export default function SearchBar() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Suggestion[]>([]);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement | null>(null);

  const trimmed = useMemo(() => q.trim(), [q]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!trimmed) {
        setItems([]);
        return;
      }
      const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(trimmed)}`);
      if (!res.ok) return;
      const json = await res.json();
      if (cancelled) return;
      setItems(json.results ?? []);
    }
    const t = setTimeout(run, 180);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [trimmed]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!boxRef.current) return;
      if (!boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  function go(href: string) {
    setOpen(false);
    setActive(-1);
    router.push(href);
  }

  return (
    <div className="relative" ref={boxRef}>
      <div className="flex items-center gap-2 rounded-full border bg-white px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-slate-200">
        <span className="text-slate-400">🔎</span>
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (!open && e.key !== 'Enter') setOpen(true);
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((i) => Math.min(i + 1, items.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((i) => Math.max(i - 1, -1));
            } else if (e.key === 'Enter') {
              e.preventDefault();
              if (active >= 0 && items[active]) go(items[active].href);
              else if (trimmed) go(`/courses?q=${encodeURIComponent(trimmed)}`);
            } else if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder="Search courses, certifications…"
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
        />
      </div>

      {open && (items.length > 0 || trimmed) && (
        <div className="absolute left-0 right-0 mt-2 overflow-hidden rounded-2xl border bg-white shadow-xl">
          {items.length > 0 ? (
            <ul className="max-h-80 overflow-auto py-2">
              {items.map((it, idx) => (
                <li key={`${it.href}-${idx}`}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => go(it.href)}
                    className={[
                      'flex w-full items-center justify-between gap-4 px-4 py-2 text-left text-sm',
                      idx === active ? 'bg-slate-50' : 'hover:bg-slate-50',
                    ].join(' ')}
                  >
                    <span className="font-medium">{it.label}</span>
                    {it.meta && <span className="text-xs text-slate-500">{it.meta}</span>}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-3 text-sm text-slate-600">
              Press <span className="rounded border px-1 py-0.5 text-xs">Enter</span> to search for “{trimmed}”
            </div>
          )}
        </div>
      )}
    </div>
  );
}
