import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo';

// Per request, so the sitemap URL follows the runtime SITE_URL.
export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/admin', '/user', '/konto', '/typer/new'],
        },
        sitemap: absoluteUrl('/sitemap.xml'),
    };
}
