import { unstable_cache } from 'next/cache';
import { fetchCalendarEvents } from '@/lib/api/calendar';
import { fetchNews, fetchNewsBySlug } from '@/lib/api/news';
import { NewsListItem } from '@/types/news';

// Cached readers for server components. Admin pages keep calling the API
// modules directly from the browser.

/** How long server-rendered public content may be served from cache. */
const REVALIDATE_SECONDS = 300;
const MAX_NEWS_PAGES = 200;

export const getNews = unstable_cache(
    (page: number) => fetchNews(page),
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
