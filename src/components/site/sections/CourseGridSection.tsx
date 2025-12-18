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
                className="group rounded-3xl overflow-hidden bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div
                  className="h-44 bg-cover bg-center relative"
                  style={{ backgroundImage: `url(${c.image_background || '/images/shape/grid-01.svg'})` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute left-4 bottom-4 flex items-center gap-3">
                    <img src={c.image_profile || '/logo/logo.png'} alt="profile" className="h-12 w-12 rounded-full border-2 border-white object-cover" />
                    <div className="text-white">
                      <p className="text-xs font-semibold opacity-90">{c.category} • {c.level}</p>
                      <h3 className="text-lg font-bold leading-tight">{c.title}</h3>
                    </div>
                  </div>
                  <div className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">{paid ? priceLabel : 'Free'}</div>
                </div>

                <div className="p-5">
                  <p className="text-sm text-slate-700 line-clamp-3">{c.description_short || c.description || 'Course description coming soon.'}</p>
                  {(c.skills && c.skills.length > 0) && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {c.skills.slice(0,4).map((s, i) => (
                        <li key={i} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{s}</li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-4 text-sm font-semibold text-slate-900 group-hover:underline">View details →</div>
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
