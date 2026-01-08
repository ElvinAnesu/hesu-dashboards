import { NextResponse } from 'next/server'

export function middleware(request) {
  const { pathname } = request.nextUrl;
  const isAuthenticated = request.cookies.has('user');

  // Protected routes
  const protectedPaths = ['/home', '/tracking'];
  const isProtectedPath = protectedPaths.some(path => pathname.startsWith(path));

  // If the path is protected and user is not authenticated, redirect to login
  if (isProtectedPath && !isAuthenticated) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // If user is authenticated and trying to access login page, redirect to home
  if (isAuthenticated && pathname === '/') {
    return NextResponse.redirect(new URL('/home', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/home/:path*', '/tracking/:path*']
} 