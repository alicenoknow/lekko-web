import { unstable_cache } from 'next/cache';
import { fetchBroadcasts } from '@/lib/api/broadcasts';
import {
    fetchCalendarEventById,
    fetchCalendarEvents,
} from '@/lib/api/calendar';
import { fetchNews, fetchNewsBySlug } from '@/lib/api/news';
import { NewsCategory, NewsListItem } from '@/types/news';

// Cached readers for server components. Admin pages keep calling the API
// modules directly from the browser.

/** How long server-rendered public content may be served from cache. */
const REVALIDATE_SECONDS = 300;
const MAX_NEWS_PAGES = 200;

export const getNews = unstable_cache(
    (page: number, category?: NewsCategory) => fetchNews(page, category),
    ['public-news-list'],
    { revalidate: REVALIDATE_SECONDS, tags: ['news'] }
);

/** Rejects with `NewsNotFoundError` for unknown or unpublished slugs. */
export const getNewsPost = unstable_cache(
    (slug: string) => fetchNewsBySlug(slug),
    ['public-news-post'],
    { revalidate: REVALIDATE_SECONDS, tags: ['news'] }
);

export const getCalendarEvents = unstable_cache(
    (from: string, to: string) => fetchCalendarEvents({ from, to }),
    ['public-calendar'],
    { revalidate: REVALIDATE_SECONDS, tags: ['calendar'] }
);

export const getCalendarEvent = unstable_cache(
    (id: number) => fetchCalendarEventById(id),
    ['public-calendar-event'],
    { revalidate: REVALIDATE_SECONDS, tags: ['calendar'] }
);

export const getBroadcasts = unstable_cache(
    (from: string, to: string) => fetchBroadcasts({ from, to }),
    ['public-broadcasts'],
    { revalidate: REVALIDATE_SECONDS, tags: ['broadcasts'] }
);

/** Resolves to null instead of rejecting, for blocks a page can do without. */
export function soft<T>(promise: Promise<T>): Promise<T | null> {
    return promise.catch((error: unknown) => {
        console.error('optional block failed to load', error);
        return null;
    });
}

/** Every published post, walking the paginated list. */
export async function getAllPublishedNews(): Promise<NewsListItem[]> {
    const posts: NewsListItem[] = [];
    for (let page = 1; page <= MAX_NEWS_PAGES; page++) {
        const { data, pagination_info } = await getNews(page);
        posts.push(...data);
        if (pagination_info.next_page === null || data.length === 0) break;
    }
    return posts;
}

/**
 * Newest posts of several sections, merged. Reads the first page of each
 * section, which is plenty for the landing pages that use it.
 */
export async function getNewsByCategories(
    categories: readonly NewsCategory[]
): Promise<NewsListItem[]> {
    const pages = await Promise.all(
        categories.map((category) => getNews(1, category))
    );
    return pages
        .flatMap((page) => page.data)
        .sort((a, b) =>
            (b.published_at ?? '').localeCompare(a.published_at ?? '')
        );
}
