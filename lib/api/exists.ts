import { ROUTES } from '@/lib/routes';
import { USE_MOCK_API } from './mocks';
import { mockNews } from './mocks/news';
import { mockVenues } from './mocks/venues';

// Used by proxy.ts. Next cannot server-render the not-found page once a
// request-time page calls notFound(): it sends an empty shell and leaves the
// 404 UI to the browser. Knowing up front that a slug is missing lets the
// proxy route the request to the prerendered not-found page instead.

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;
const TIMEOUT_MS = 1500;
const TTL_MS = 60_000;
const MAX_ENTRIES = 500;

const cache = new Map<string, { exists: boolean; at: number }>();

type Check = {
    api: string;
    mock: (slug: string) => boolean;
};

const CHECKS: Record<string, Check> = {
    [ROUTES.venues]: {
        api: 'venues',
        mock: (slug) => mockVenues.some((v) => v.slug === slug),
    },
    [ROUTES.news]: {
        api: 'news',
        mock: (slug) =>
            mockNews.some((n) => n.slug === slug && n.status === 'published'),
    },
};

/** `/stadiony/x` -> the check and slug; null for every other path. */
function matchDetailPath(pathname: string): [Check, string] | null {
    const [, section, slug, ...rest] = pathname.split('/');
    const check = CHECKS[`/${section}`];
    if (!check || !slug || rest.some(Boolean)) return null;
    try {
        return [check, decodeURIComponent(slug)];
    } catch {
        return null;
    }
}

/**
 * False only when the backend says the detail page is missing. Any other
 * outcome (error, timeout, unrelated path) is true, so the page itself
 * decides.
 */
export async function detailPageExists(pathname: string): Promise<boolean> {
    const match = matchDetailPath(pathname);
    if (!match) return true;
    const [check, slug] = match;
    if (USE_MOCK_API) return check.mock(slug);

    const key = `${check.api}/${slug}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < TTL_MS) return hit.exists;

    let exists = true;
    try {
        const res = await fetch(
            `${API_URL}/api/v1/${check.api}/${encodeURIComponent(slug)}`,
            { signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' }
        );
        exists = res.status !== 404;
    } catch {
        return true;
    }
    if (cache.size >= MAX_ENTRIES) cache.clear();
    cache.set(key, { exists, at: Date.now() });
    return exists;
}
