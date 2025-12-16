import Navbar from '@/components/site/Navbar';
import RouteTransition from '@/components/site/RouteTransition';
import { SessionProvider } from 'next-auth/react';
import { auth } from '@/auth';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  return (
    <SessionProvider session={session as any}>
      <Navbar />
      <main className="min-h-[70vh] bg-white">
        <RouteTransition>{children}</RouteTransition>
      </main>
      <footer className="border-t bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-slate-600">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="font-semibold text-slate-900">WECLEARN</div>
            <div>© {new Date().getFullYear()} WECLEARN. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </SessionProvider>
  );
}
