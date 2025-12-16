import Link from 'next/link';
import { auth } from '@/auth';
import { SessionProvider } from 'next-auth/react';
import { redirect } from 'next/navigation';

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  // Redirect to login if not authenticated
  if (!session?.user) {
    redirect('/admin/login');
  }

  // Redirect to login if not admin
  if ((session as any).role !== 'admin') {
    redirect('/admin/login');
  }

  return (
    <SessionProvider session={session as any}>
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-0 lg:grid-cols-[260px_1fr]">
          <aside className="border-b bg-white p-4 lg:min-h-screen lg:border-b-0 lg:border-r">
            <Link href="/admin" className="flex items-center gap-2 font-bold">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white">
                W
              </span>
              Admin
            </Link>
            <nav className="mt-6 grid gap-1 text-sm">
              <Link className="rounded-xl px-3 py-2 font-semibold hover:bg-slate-50" href="/admin">
                Dashboard
              </Link>
              <Link className="rounded-xl px-3 py-2 font-semibold hover:bg-slate-50" href="/admin/courses">
                Courses
              </Link>
              <Link className="rounded-xl px-3 py-2 font-semibold hover:bg-slate-50" href="/admin/leads">
                Leads
              </Link>
              <Link className="rounded-xl px-3 py-2 font-semibold hover:bg-slate-50" href="/admin/payments">
                Payments
              </Link>
              <Link className="rounded-xl px-3 py-2 font-semibold hover:bg-slate-50" href="/">
                Back to site
              </Link>
            </nav>

            <div className="mt-8 rounded-2xl border bg-slate-50 p-3 text-xs text-slate-600">
              Admin access is protected by role. Create an admin user using the provided seed script.
            </div>
          </aside>

          <main className="p-4 sm:p-8">{children}</main>
        </div>
      </div>
    </SessionProvider>
  );
}
