import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { auth } from './src/auth';

export const config = {
  matcher: ['/admin/:path*'],
};

export const runtime = 'nodejs';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow login page without authentication
  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
    return NextResponse.next();
  }

  // For any other admin route, require authentication
  if (pathname.startsWith('/admin')) {
    const session = await auth();
    if (!session?.user) {
      const url = new URL('/admin/login', req.url);
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }

    const role = (session as any).role;
    if (role !== 'admin') {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
  }

  return NextResponse.next();
}
