import { clerkMiddleware as authMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isPublicRoute = createRouteMatcher([
  '/', // The new landing page
  '/api/webhooks(.*)', // Allow webhooks
]);

const isProtectedRoute = createRouteMatcher([
  '/dashboard(.*)', // The main app
]);

export default authMiddleware((auth, req) => { // Changed to authMiddleware
  const { userId } = auth();

  // If the user is logged in and visits the public landing page...
  if (userId && isPublicRoute(req)) {
    // ...redirect them to the dashboard.
    const dashboardUrl = new URL('/dashboard', req.url);
    return NextResponse.redirect(dashboardUrl);
  }

  // If the user is not logged in and tries to access a protected route...
  if (!userId && isProtectedRoute(req)) {
    // ...protect it. This will automatically redirect to sign-in.
    return auth().protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};