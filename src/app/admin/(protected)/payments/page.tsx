'use client';

import { useEffect, useMemo, useState } from 'react';

type Provider = {
  name: string;
  enabled: number;
  is_active: number;
  config_json?: string;
};

const defaults: Provider[] = [
  { name: 'stripe', enabled: 0, is_active: 0 },
  { name: 'flutterwave', enabled: 0, is_active: 0 },
  { name: 'mtn_momo', enabled: 0, is_active: 0 },
  { name: 'paypal', enabled: 0, is_active: 0 },
];

export default function PaymentsAdminPage() {
  const [providers, setProviders] = useState<Provider[]>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch('/api/admin/payments');
      setLoading(false);
      if (!res.ok) return;
      const j = await res.json();
      const server = (j.providers ?? []) as Provider[];
      const merged = defaults.map((d) => server.find((s) => s.name === d.name) ?? d);
      setProviders(merged);
    }
    load();
  }, []);

  const active = useMemo(() => providers.find((p) => p.is_active)?.name ?? null, [providers]);

  async function save() {
    setSaving(true);
    setMsg(null);
    const res = await fetch('/api/admin/payments', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        providers: providers.map((p) => ({
          name: p.name,
          enabled: !!p.enabled,
          is_active: !!p.is_active,
          config: p.config_json ? JSON.parse(p.config_json) : {},
        })),
      }),
    });
    setSaving(false);
    setMsg(res.ok ? 'Saved.' : 'Failed to save.');
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Payments</h1>
      <p className="mt-2 text-sm text-slate-600">
        Payments are optional. Enable a provider later without code changes. Only one provider can be active.
      </p>

      <div className="mt-6 rounded-3xl border bg-white p-6">
        {loading ? (
          <div className="text-sm text-slate-600">Loading…</div>
        ) : (
          <div className="grid gap-4">
            {providers.map((p) => (
              <div key={p.name} className="rounded-2xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{p.name}</div>
                    <div className="text-xs text-slate-500">Enable + optionally set as active.</div>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={!!p.enabled}
                        onChange={(e) => {
                          setProviders((xs) =>
                            xs.map((x) => (x.name === p.name ? { ...x, enabled: e.target.checked ? 1 : 0 } : x))
                          );
                        }}
                      />
                      Enabled
                    </label>

                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="radio"
                        name="activeProvider"
                        checked={!!p.is_active}
                        onChange={() => {
                          setProviders((xs) =>
                            xs.map((x) => ({ ...x, is_active: x.name === p.name ? 1 : 0 }))
                          );
                        }}
                        disabled={!p.enabled}
                      />
                      Active
                    </label>
                  </div>
                </div>

                <details className="mt-3">
                  <summary className="cursor-pointer text-sm font-semibold text-slate-700">Configuration (later)</summary>
                  <textarea
                    value={p.config_json ?? '{\n  \"apiKey\": \"\"\n}'}
                    onChange={(e) =>
                      setProviders((xs) =>
                        xs.map((x) => (x.name === p.name ? { ...x, config_json: e.target.value } : x))
                      )
                    }
                    rows={6}
                    className="mt-2 w-full rounded-2xl border px-4 py-3 font-mono text-xs outline-none focus:ring-2 focus:ring-slate-200"
                  />
                  <div className="mt-2 text-xs text-slate-500">
                    Paste keys here later. We will wire the provider when you decide which one to activate.
                  </div>
                </details>
              </div>
            ))}

            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">
              Current active provider: <span className="font-semibold">{active ?? 'none'}</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={save}
                disabled={saving}
                className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save settings'}
              </button>
              {msg && <div className="text-sm text-slate-600">{msg}</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
