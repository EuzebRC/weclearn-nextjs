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
      <div className="min-h-full bg-white">
        {/* Protected admin pages should use the global admin layout (sidebar/header).
            This layout only enforces authentication and provides SessionProvider.
            The actual sidebar/header is rendered by the parent admin layout.
        */}
        <div className="p-4 sm:p-8 bg-transparent" style={{ height: 'auto', minHeight: '100%' }}>
          {children}
        </div>
      </div>
    </SessionProvider>
  );
}
