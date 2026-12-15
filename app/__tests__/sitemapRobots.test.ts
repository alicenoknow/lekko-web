import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The cache needs a running Next server; call the readers straight through.
vi.mock('next/cache', () => ({
    unstable_cache: <T>(fn: T) => fn,
}));

import robots from '../robots';
import sitemap from '../sitemap';
import * as sitemapApi from '@/lib/api/sitemap';
import { mockNews } from '@/lib/api/mocks/news';

beforeEach(() => {
    vi.stubEnv('SITE_URL', 'https://example.pl');
    vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 100 });
});

afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe('robots', () => {
    it('allows everything except private sections and links the sitemap', () => {
        expect(robots()).toEqual({
            rules: {
                userAgent: '*',
                allow: '/',
                disallow: ['/admin', '/user', '/konto', '/typer/new'],
            },
            sitemap: 'https://example.pl/sitemap.xml',
        });
    });
});

describe('sitemap', () => {
    it('lists the home page, static pages, news list and calendar', async () => {
        const urls = (await sitemap()).map((entry) => entry.url);
        expect(urls).toEqual(
            expect.arrayContaining([
                'https://example.pl/',
                'https://example.pl/aktualnosci',
                'https://example.pl/kalendarz',
                'https://example.pl/transmisje',
                'https://example.pl/rankingi',
                'https://example.pl/stadiony',
                'https://example.pl/stadiony/stadion-slaski',
                'https://example.pl/terms-of-service',
                'https://example.pl/privacy-policy',
            ])
        );
        expect(urls.some((url) => /\/(admin|user|typer)/.test(url))).toBe(
            false
        );
    });

    it('lists every published article with lastmod from updated_at', async () => {
        const entries = await sitemap();
        const published = mockNews.filter((n) => n.status === 'published');
        expect(published.length).toBeGreaterThan(0);

        for (const post of published) {
            expect(entries).toContainEqual(
                expect.objectContaining({
                    url: `https://example.pl/aktualnosci/${post.slug}`,
                    lastModified: post.updated_at,
                })
            );
        }
        const draft = mockNews.find((n) => n.status === 'draft')!;
        expect(entries.map((e) => e.url)).not.toContain(
            `https://example.pl/aktualnosci/${draft.slug}`
        );
    });

    it('still serves the static pages when the news API fails', async () => {
        vi.spyOn(sitemapApi, 'fetchSitemap').mockRejectedValue(
            new Error('down')
        );
        vi.spyOn(console, 'error').mockImplementation(() => {});

        const urls = (await sitemap()).map((entry) => entry.url);
        expect(urls).toContain('https://example.pl/aktualnosci');
        expect(urls.some((url) => url.includes('/aktualnosci/'))).toBe(false);
        expect(urls.some((url) => url.includes('/stadiony/'))).toBe(false);
    });
});
