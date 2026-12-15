import type { Metadata } from 'next';
import { NewsPost } from '@/types/news';
import { newsPostPath } from '@/lib/routes';

export const SITE_NAME = 'Lekkoatletawka';
export const SITE_DESCRIPTION =
    'Lekkoatletawka – aktualności, kalendarz zawodów i typer lekkoatletyczny.';

const DEFAULT_SITE_URL = 'http://localhost:3000';

/**
 * Public origin of the site, without a trailing slash. Server-side only:
 * `SITE_URL` is not exposed to the browser.
 */
export function siteUrl(): string {
    const value = process.env.SITE_URL?.trim() || DEFAULT_SITE_URL;
    return value.replace(/\/+$/, '');
}

/** Resolves a root-relative path against the site origin; absolute URLs pass through. */
export function absoluteUrl(path: string): string {
    return new URL(path, `${siteUrl()}/`).toString();
}

export function pageTitle(title: string): string {
    return `${title} | ${SITE_NAME}`;
}

/** Metadata for a published article. URLs are absolute, so no `metadataBase` is needed. */
export function buildNewsMetadata(post: NewsPost): Metadata {
    const url = absoluteUrl(newsPostPath(post.slug));
    const image = post.image_url ? absoluteUrl(post.image_url) : null;
    return {
        title: pageTitle(post.title),
        description: post.excerpt,
        authors: [{ name: post.author_name }],
        alternates: { canonical: url },
        openGraph: {
            type: 'article',
            url,
            title: post.title,
            description: post.excerpt,
            siteName: SITE_NAME,
            locale: 'pl_PL',
            ...(post.published_at && { publishedTime: post.published_at }),
            modifiedTime: post.updated_at,
            authors: [post.author_name],
            ...(image && { images: [{ url: image }] }),
        },
        twitter: {
            card: image ? 'summary_large_image' : 'summary',
            title: post.title,
            description: post.excerpt,
            ...(image && { images: [image] }),
        },
    };
}

/** schema.org `NewsArticle` for a published article. */
export function buildNewsJsonLd(post: NewsPost): Record<string, unknown> {
    const url = absoluteUrl(newsPostPath(post.slug));
    return {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: post.title,
        description: post.excerpt,
        url,
        mainEntityOfPage: url,
        ...(post.published_at && { datePublished: post.published_at }),
        dateModified: post.updated_at,
        author: { '@type': 'Person', name: post.author_name },
        publisher: { '@type': 'Organization', name: SITE_NAME, url: siteUrl() },
        ...(post.image_url && { image: [absoluteUrl(post.image_url)] }),
    };
}

/**
 * JSON for an inline `<script type="application/ld+json">`. Escapes `<` so
 * user content cannot close the script tag or open a comment.
 */
export function serializeJsonLd(data: unknown): string {
    return JSON.stringify(data).replace(/</g, '\\u003c');
}
