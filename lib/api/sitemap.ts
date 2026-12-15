import axios from 'axios';
import { apiRequest } from './common';
import { mockDelay, USE_MOCK_API } from './mocks';
import { mockCalendarEvents } from './mocks/calendar';
import { mockNews } from './mocks/news';
import { mockVenues } from './mocks/venues';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export interface SitemapEntry {
    slug: string;
    /** Always sent by the backend; the mocks may leave it out. */
    updated_at?: string;
}

/** `GET /sitemap`: every public detail page with its last change. */
export interface SitemapData {
    /** Published posts, newest first. */
    news: SitemapEntry[];
    calendar: SitemapEntry[];
    venues: SitemapEntry[];
}

export async function fetchSitemap(): Promise<SitemapData> {
    if (USE_MOCK_API) return mockDelay(mockSitemap(), 0);

    return apiRequest<SitemapData>(() =>
        axios.get(`${API_URL}/api/v1/sitemap`)
    );
}

function mockSitemap(): SitemapData {
    const entry = ({ slug, updated_at }: SitemapEntry): SitemapEntry =>
        updated_at ? { slug, updated_at } : { slug };
    return {
        news: mockNews
            .filter((n) => n.status === 'published')
            .sort((a, b) =>
                (b.published_at ?? '').localeCompare(a.published_at ?? '')
            )
            .map(entry),
        calendar: mockCalendarEvents.map(entry),
        venues: mockVenues.map(entry),
    };
}
