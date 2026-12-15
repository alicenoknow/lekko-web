/** Public origin of the site, without a trailing slash. */
export const SITE_URL = (
    process.env.SITE_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

export const SITE_NAME = 'Lekkoatletawka';

export function absoluteUrl(path = '/'): string {
    return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Page title that ignores any `title.template` set by a parent layout. */
export function pageTitle(title: string): { absolute: string } {
    return { absolute: `${title} | ${SITE_NAME}` };
}
