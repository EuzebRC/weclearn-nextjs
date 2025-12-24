"use client";
import { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';

export default function DomAttributeChecker() {
  const { showToast } = useToast();
  const [matches, setMatches] = useState<Array<{ tag: string; attr: string; value: string; snippet: string }>>([]);

  useEffect(() => {
    try {
      const found: Array<{ tag: string; attr: string; value: string; snippet: string }> = [];
      const patterns = [/^bis_/, /__processed/, /\bbis\b/, /processed/];

      // Scan a subset of the DOM (limit to first 2000 elements to avoid perf hit)
      const all = Array.from(document.querySelectorAll('*'));
      for (let i = 0; i < all.length && i < 2000; i++) {
        const el = all[i] as Element & { outerHTML?: string };
        for (let j = 0; j < el.attributes.length; j++) {
          const a = el.attributes[j];
          const name = a.name || '';
          if (patterns.some((p) => p.test(name))) {
            found.push({ tag: el.tagName.toLowerCase(), attr: name, value: a.value || '', snippet: (el.outerHTML || '').slice(0, 200) });
            if (found.length >= 20) break;
          }
        }
        if (found.length >= 20) break;
      }

      if (found.length) {
        // eslint-disable-next-line no-console
        console.warn('DomAttributeChecker found injected attributes (first matches):', found);
        showToast(`Detected ${found.length} injected DOM attributes (check console). Disable extensions or use Incognito.`, 'error');
        setMatches(found);
      }
    } catch (err) {
      // ignore
    }
  }, [showToast]);

  if (!matches || matches.length === 0) return null;

  return (
    <div style={{ position: 'fixed', right: 12, bottom: 12, zIndex: 99999, maxWidth: 420 }}>
      <div className="rounded-md bg-red-600 text-white p-3 shadow-lg">
        <div style={{ fontWeight: 600, marginBottom: 6 }}>Injected DOM attributes detected</div>
        <div style={{ fontSize: 12, opacity: 0.95, maxHeight: 220, overflow: 'auto' }}>
          {matches.slice(0, 10).map((m, i) => (
            <div key={i} style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, opacity: 0.9 }}><strong>{m.attr}</strong> on &lt;{m.tag}&gt;</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>{m.value ? JSON.stringify(m.value).slice(0, 200) : '(no value)'}</div>
              <div style={{ fontSize: 11, opacity: 0.75, marginTop: 4 }}>{m.snippet}</div>
            </div>
          ))}
          <div style={{ fontSize: 12, opacity: 0.95, marginTop: 6 }}>Disable extensions or use Incognito to avoid hydration mismatches.</div>
        </div>
      </div>
    </div>
  );
}
