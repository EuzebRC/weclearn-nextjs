import { auth } from '@/auth';
import Link from 'next/link';
import { listPublishedCourses } from '@/lib/courses';

export default async function CoursesPage({ searchParams }: { searchParams: { q?: string } }) {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const q = (searchParams?.q ?? '').toLowerCase().trim();

  const all = listPublishedCourses(200);
  const courses = q ? all.filter((c) => c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)) : all;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Courses</h1>
          <p className="mt-2 text-sm text-slate-600">
            {isLoggedIn ? 'Prices unlocked.' : 'Log in to unlock prices for paid courses.'}
          </p>
        </div>
        <Link href="/account/login" className="inline-flex rounded-full border px-4 py-2 text-sm font-semibold hover:bg-white">
          {isLoggedIn ? 'Go to account' : 'Log in'}
        </Link>
      </div>

      {q && (
        <div className="mt-5 text-sm text-slate-600">
          Showing results for <span className="font-semibold text-slate-900">“{q}”</span>
        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => {
          const paid = !!c.is_paid;
          const amount = c.price_cents / 100;
          const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(amount);
          const price = paid ? (isLoggedIn ? `${c.currency} ${formatted}` : 'Price locked') : 'Free';

          return (
            <Link key={c.id} href={`/courses/${c.slug}`} className="rounded-3xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-xs font-semibold text-slate-500">{c.category} • {c.level}</p>
              <div className="mt-2 flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold">{c.title}</h3>
                <div className="rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">{price}</div>
              </div>
              <p className="mt-3 line-clamp-3 text-sm text-slate-600">{c.description || 'Course description coming soon.'}</p>
            </Link>
          );
        })}
      </div>

      {courses.length === 0 && (
        <div className="mt-10 rounded-2xl border bg-slate-50 p-6 text-sm text-slate-700">
          No courses found.
        </div>
      )}
    </div>
  );
}
