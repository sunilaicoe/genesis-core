import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Public routes that don't require authentication
const publicRoutes = ['/login', '/auth/verify', '/landing', '/share'];

// API routes that are always accessible
const publicApiRoutes = ['/api/auth/send-magic-link', '/api/auth/verify', '/api/auth/session', '/api/auth/smtp-test', '/api/auth/complete-onboarding', '/api/test'];

// Routes excluded from onboarding gate (OB-004)
const onboardingExcluded = ['/login', '/api', '/onboarding', '/auth', '/share', '/landing'];

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const sessionToken = request.cookies.get('session_token')?.value;
  const onboardingDone = request.cookies.get('onboarding_done')?.value;

  // Check if route is public
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));
  const isPublicApiRoute = publicApiRoutes.some(route => pathname.startsWith(route));
  const isAuthRoute = pathname.startsWith('/auth/') && !pathname.startsWith('/auth/api/');

  // If user is authenticated and tries to access login page, redirect to home
  if (sessionToken && (isAuthRoute || pathname === '/login')) {
    const url = request.nextUrl.clone();
    url.pathname = '/home';
    return NextResponse.redirect(url);
  }

  // OB-004: Onboarding gate — authenticated users without onboarding_done cookie
  // are redirected to /onboarding, unless they're already on an excluded route.
  if (
    sessionToken &&
    !onboardingDone &&
    !onboardingExcluded.some(r => pathname.startsWith(r)) &&
    !pathname.includes('.')  // skip static files
  ) {
    const url = request.nextUrl.clone();
    url.pathname = '/onboarding';
    return NextResponse.redirect(url);
  }

  // For protected routes, check authentication
  // Note: We're not enforcing auth on all routes by default
  // Use the ProtectedRoute component in pages that require auth
  // Redirect logic for root path
  if (pathname === '/') {
    const email = searchParams.get('email');
    const action = searchParams.get('action');
    const workflowId = searchParams.get('workflowId');

    // If user has workflow parameters, let them through to the voice interface
    if (action === 'new' || workflowId) {
      // Allow access to voice interface
    } else if (sessionToken) {
      // Authenticated user without workflow params - redirect to home
      const url = request.nextUrl.clone();
      url.pathname = '/home';
      return NextResponse.redirect(url);
    } else if (!email) {
      // Unauthenticated user without email - redirect to login
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
  }

  // Create response
  const response = NextResponse.next();

  // Apply COOP/COEP headers for WebContainer support on main app pages
  // Skip for pages/API routes that need to load external resources without CORS
  const shouldApplyCOOP =
    pathname !== '/' &&  // Main page contains MockupView iframe with external CDN resources
    !pathname.startsWith('/share/') &&
    !pathname.startsWith('/sandbox/') &&  // Sandbox preview page loads external CDN resources
    !pathname.startsWith('/api/docs/') &&
    !pathname.startsWith('/api/sandbox-preview/') &&
    !pathname.startsWith('/api/sandbox-files/') &&
    !pathname.startsWith('/api/e2b-sandbox/') &&  // E2B sandbox API returns external URLs
    !pathname.startsWith('/_next/') &&
    !pathname.includes('.'); // Skip static files (images, fonts, etc.)

  if (shouldApplyCOOP) {
    response.headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
    response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  }

  return response;
}

export const config = {
  // Match all paths
  matcher: '/:path*',
};
