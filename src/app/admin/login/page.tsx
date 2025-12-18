export const dynamic = 'force-dynamic';

import Image from 'next/image';
import LoginFormClient from '@/components/admin/LoginFormClient';

export default function AdminLoginPage() {
  return (
    <div className="relative min-h-full overflow-hidden">
      <Image
        src="/admin-login-bg.png"
        alt=""
        fill
        className="object-cover"
        priority
      />
      <div className="absolute inset-0 bg-slate-900/35" />

      <div className="relative mx-auto flex min-h-full max-w-6xl items-center justify-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/25 bg-white/15 p-6 shadow-2xl backdrop-blur-xl">
          <h1 className="text-2xl font-bold text-white">Admin login</h1>
          <p className="mt-2 text-sm text-white/80">
            Sign in to manage courses, pages, menus, widgets, and templates.
          </p>

          <LoginFormClient />

          <div className="mt-5 text-xs text-white/70">
            Tip: create your first admin using the seed script in the documentation.
          </div>
        </div>
      </div>
    </div>
  );
}
