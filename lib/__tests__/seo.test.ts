import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    absoluteUrl,
    buildNewsJsonLd,
    buildNewsMetadata,
    serializeJsonLd,
    siteUrl,
} from '../seo';
import { NewsPost } from '@/types/news';

const post: NewsPost = {
    id: 1,
    slug: 'witamy-w-lekkoatletawce',
    title: 'Witamy w Lekkoatletawce!',
    excerpt: 'Ruszamy! Typuj wyniki zawodów.',
    content: 'Ruszamy!\n\nTypuj wyniki zawodów.',
    image_url: '/track.svg',
    category: 'podsumowanie',
    status: 'published',
    published_at: '2026-05-01T10:00:00Z',
    updated_at: '2026-05-03T08:00:00Z',
    author_name: 'Redakcja',
    calendar_event_id: null,
};

afterEach(() => vi.unstubAllEnvs());

describe('siteUrl', () => {
    it('defaults to localhost', () => {
        vi.stubEnv('SITE_URL', '');
        expect(siteUrl()).toBe('http://localhost:3000');
    });

    it('reads SITE_URL and drops trailing slashes', () => {
        vi.stubEnv('SITE_URL', 'https://example.pl/');
        expect(siteUrl()).toBe('https://example.pl');
        expect(absoluteUrl('/aktualnosci')).toBe(
            'https://example.pl/aktualnosci'
        );
    });

    it('leaves absolute URLs alone', () => {
        vi.stubEnv('SITE_URL', 'https://example.pl');
        expect(absoluteUrl('https://cdn.example.com/a.jpg')).toBe(
            'https://cdn.example.com/a.jpg'
        );
    });
});

describe('buildNewsMetadata', () => {
    it('builds title, description, canonical and Open Graph article data', () => {
        vi.stubEnv('SITE_URL', 'https://example.pl');
        const url = 'https://example.pl/aktualnosci/witamy-w-lekkoatletawce';

        expect(buildNewsMetadata(post)).toMatchObject({
            title: 'Witamy w Lekkoatletawce! | Lekkoatletawka',
            description: post.excerpt,
            alternates: { canonical: url },
            openGraph: {
                type: 'article',
                url,
                title: post.title,
                description: post.excerpt,
                publishedTime: '2026-05-01T10:00:00Z',
                modifiedTime: '2026-05-03T08:00:00Z',
                authors: ['Redakcja'],
                images: [{ url: 'https://example.pl/track.svg' }],
            },
            twitter: { card: 'summary_large_image' },
        });
    });

    it('omits the image when the post has none', () => {
        const metadata = buildNewsMetadata({ ...post, image_url: null });
        expect(metadata.openGraph).not.toHaveProperty('images');
        expect(metadata.twitter).toMatchObject({ card: 'summary' });
    });
});

describe('buildNewsJsonLd', () => {
    it('describes a NewsArticle', () => {
        vi.stubEnv('SITE_URL', 'https://example.pl');
        expect(buildNewsJsonLd(post)).toMatchObject({
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: post.title,
            datePublished: '2026-05-01T10:00:00Z',
            dateModified: '2026-05-03T08:00:00Z',
            author: { '@type': 'Person', name: 'Redakcja' },
            image: ['https://example.pl/track.svg'],
        });
    });

    it('omits the image when the post has none', () => {
        expect(
            buildNewsJsonLd({ ...post, image_url: null })
        ).not.toHaveProperty('image');
    });
});

describe('serializeJsonLd', () => {
    it('escapes < so content cannot close the script tag', () => {
        const json = serializeJsonLd({
            headline: '</script><script>alert(1)</script>',
        });
        expect(json).not.toContain('<');
        expect(json).toContain('\\u003c/script>');
        expect(JSON.parse(json).headline).toBe(
            '</script><script>alert(1)</script>'
        );
    });
});
