import { auth } from '@/lib/auth/server';

export async function proxy(request: any) {
  // If no auth middleware is required for all routes, just pass through.
  // Neon's `auth.middleware()` can be used to protect specific routes.
  // We will leave it basic and let the client handle auth redirection for now.
  return auth.middleware(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
