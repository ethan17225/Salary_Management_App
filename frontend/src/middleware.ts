import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE_NAME = 'payday_session';
const PUBLIC_PATHS = new Set(['/login', '/register', '/forgot-password', '/reset-password', '/icon.svg', '/apple-icon.png', '/favicon.ico']);

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname.startsWith('/api/') || pathname.startsWith('/_next/')) {
    return NextResponse.next();
  }

  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const fullPath = `${pathname}${search}`;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    const loginUrl = new URL('/login', request.url);
    if (fullPath && fullPath !== '/') {
      loginUrl.searchParams.set('next', fullPath);
    }
    return NextResponse.redirect(loginUrl);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', fullPath);
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png).*)'],
};
