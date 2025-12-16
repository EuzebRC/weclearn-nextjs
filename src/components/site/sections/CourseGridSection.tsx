import Link from 'next/link';
import { auth } from '@/auth';
import { listPublishedCourses } from '@/lib/courses';

function formatMoney(currency: string, cents: number) {
  // cents might actually be whole-unit if you prefer; we keep cents naming for future payment integrations
  const value = cents / 100;
  
  // Map currency symbols to ISO codes
  const currencyMap: Record<string, string> = {
    '$': 'USD',
    '€': 'EUR',
    '£': 'GBP',
    '¥': 'JPY',
    'RWF': 'RWF',
    'USD': 'USD',
    'EUR': 'EUR',
    'GBP': 'GBP',
  };
  
  // Get the valid ISO currency code
  const isoCode = currencyMap[currency] || 'USD';
  
  return new Intl.NumberFormat('en', { style: 'currency', currency: isoCode }).format(value);
}

export default async function CourseGridSection(props: { title: string; subtitle: string; limit?: number }) {
  const session = await auth();
  const isLoggedIn = !!session?.user;

  const courses = listPublishedCourses(props.limit ?? 6);

  return (
    <section className="py-14">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{props.title}</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">{props.subtitle}</p>
          </div>
          <Link href="/courses" className="hidden rounded-full border px-4 py-2 text-sm font-semibold hover:bg-white sm:inline-flex">
            View all
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => {
            const paid = !!c.is_paid;
            const priceLabel = paid
              ? (isLoggedIn ? formatMoney(c.currency, c.price_cents) : 'Price locked')
              : 'Free';

            return (
              <Link
                key={c.id}
                href={`/courses/${c.slug}`}
                className="group rounded-3xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">{c.category} • {c.level}</p>
                    <h3 className="mt-2 text-lg font-bold">{c.title}</h3>
                  </div>
                  <div className="rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                    {priceLabel}
                  </div>
                </div>
                <p className="mt-3 line-clamp-3 text-sm text-slate-600">{c.description || 'Course description coming soon.'}</p>
                <div className="mt-4 text-sm font-semibold text-slate-900 group-hover:underline">
                  View details →
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-6 sm:hidden">
          <Link href="/courses" className="inline-flex w-full justify-center rounded-full border px-4 py-2 text-sm font-semibold hover:bg-white">
            View all
          </Link>
        </div>
      </div>
    </section>
  );
}
