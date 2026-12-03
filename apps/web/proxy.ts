import { NextResponse, type NextRequest } from 'next/server';
import { SITE_PATH_HEADER } from '@/lib/paths';

/**
 * A not-found page gets no params, so the public site's 404 could not tell
 * which site (and which address) it is for. This passes the address on as
 * a request header, so the 404 can be drawn in that site's theme with its
 * own pages to suggest.
 */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(SITE_PATH_HEADER, request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: '/sites/:path*' };
