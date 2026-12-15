import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { detailPageExists } from '@/lib/api/exists';

/** Not a route: requests rewritten here get the prerendered 404 page. */
const NOT_FOUND_PATH = '/_missing';

export async function proxy(request: NextRequest) {
    const exists = await detailPageExists(request.nextUrl.pathname);
    const response = exists
        ? NextResponse.next()
        : NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url));

    // Essential security headers
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'origin-when-cross-origin');

    // Keeps the site out of search results until it has real content.
    // robots.txt stays open so crawlers can fetch pages and see this header.
    if (process.env.SITE_NOINDEX === 'true') {
        response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    }

    // HSTS in production only
    if (process.env.NODE_ENV === 'production') {
        response.headers.set(
            'Strict-Transport-Security',
            'max-age=31536000; includeSubDomains'
        );
    }

    return response;
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
