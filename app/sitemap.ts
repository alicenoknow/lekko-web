import type { MetadataRoute } from 'next';
import { getAllPublishedNews } from '@/lib/api/server';
import { fetchVenues } from '@/lib/api/venues';
import { newsPostPath, ROUTES, venuePath } from '@/lib/routes';
import { absoluteUrl } from '@/lib/seo';
import { NewsListItem } from '@/types/news';
import { VenueListItem } from '@/types/venues';

// Built per request so it reads the runtime SITE_URL and never bakes in a
// build-time API failure; the article list itself is cached for a few minutes.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    let posts: NewsListItem[] = [];
    try {
        posts = await getAllPublishedNews();
    } catch (error) {
        // Still serve the static pages when the API is down.
        console.error('sitemap: could not load news', error);
    }

    let venues: readonly VenueListItem[] = [];
    try {
        venues = (await fetchVenues()).data;
    } catch (error) {
        console.error('sitemap: could not load venues', error);
    }

    return [
        {
            url: absoluteUrl(ROUTES.home),
            changeFrequency: 'weekly',
            priority: 1,
        },
        {
            url: absoluteUrl(ROUTES.news),
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: absoluteUrl(ROUTES.calendar),
            changeFrequency: 'daily',
            priority: 0.8,
        },
        {
            url: absoluteUrl(ROUTES.broadcasts),
            changeFrequency: 'daily',
            priority: 0.8,
        },
        {
            url: absoluteUrl(ROUTES.rankings),
            changeFrequency: 'weekly',
            priority: 0.7,
        },
        {
            url: absoluteUrl(ROUTES.venues),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: absoluteUrl(ROUTES.season),
            changeFrequency: 'weekly',
            priority: 0.7,
        },
        {
            url: absoluteUrl(ROUTES.fun),
            changeFrequency: 'weekly',
            priority: 0.5,
        },
        {
            url: absoluteUrl(ROUTES.other),
            changeFrequency: 'weekly',
            priority: 0.5,
        },
        ...venues.map((venue) => ({
            url: absoluteUrl(venuePath(venue.slug)),
            changeFrequency: 'monthly' as const,
            priority: 0.5,
        })),
        ...posts.map((post) => ({
            url: absoluteUrl(newsPostPath(post.slug)),
            lastModified: post.updated_at,
            changeFrequency: 'monthly' as const,
            priority: 0.7,
        })),
        {
            url: absoluteUrl(ROUTES.terms),
            changeFrequency: 'yearly',
            priority: 0.2,
        },
        {
            url: absoluteUrl(ROUTES.privacy),
            changeFrequency: 'yearly',
            priority: 0.2,
        },
    ];
}
