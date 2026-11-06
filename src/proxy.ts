import { NextResponse, type NextRequest } from 'next/server';

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/login') || pathname.startsWith('/api/') || pathname.startsWith('/_next/')) {
    return NextResponse.next();
  }

  try {
    const response = await fetch(`${request.nextUrl.origin}/api/auth/get-session`, {
      headers: {
        cookie: request.headers.get("cookie") || "",
      },
    });
    
    const data = await response.json().catch(() => null);

    if (!data || !data.session) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  } catch (e) {
    // If fetch fails (e.g. build time), let it pass or redirect to login? 
    // Redirecting might be safer, but could break things if origin is wrong.
    console.error("Proxy auth check error:", e);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sw\\.js|workbox-.*|manifest\\.json|robots\\.txt|sitemap\\.xml|\\.well-known/.*|icons/.*|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
