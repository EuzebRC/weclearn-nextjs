import { Outfit } from 'next/font/google';
import './globals.css';

export const metadata = {
  title: "WEC Learn",
  icons: [{ rel: "icon", url: "public/favicon.png" }],
};


import Providers from '@/components/Providers';
import Script from 'next/script';

const outfit = Outfit({
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.className} dark:bg-gray-900`}>
        {/* Inline script runs before React hydration to remove attributes injected by browser extensions
            that can cause hydration mismatches (e.g., attributes starting with `bis_` or `__processed`). */}
        <Script
          id="strip-injected-attrs"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html:
              '(' +
              (function () {
                try {
                  const patterns = [/^bis_/, /^__processed/, /bis_register/];
                  const should = (n: string) => patterns.some((p) => p.test(n));
                  const sweepAttrs = (el: Element | null) => {
                    if (!el || !el.attributes) return 0;
                    let removed = 0;
                    for (let i = el.attributes.length - 1; i >= 0; i--) {
                      const name = el.attributes[i] && el.attributes[i].name;
                      if (name && should(name)) {
                        el.removeAttribute(name);
                        removed++;
                      }
                    }
                    return removed;
                  };
                  sweepAttrs(document.documentElement);
                  sweepAttrs(document.body);
                  const all = document.querySelectorAll('*');
                  let total = 0;
                  for (let i = 0; i < all.length && i < 2000; i++) {
                    total += sweepAttrs(all[i]);
                    if (total > 200) break;
                  }
                } catch (e) {
                  // ignore
                }
              }).toString() +
              ')();',
          }}
        />
        <Providers>{children}</Providers>
      </body>
    </html>
  );

}
