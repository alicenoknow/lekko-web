import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { FaArrowLeft } from 'react-icons/fa';
import NewsBody from '@/components/news/NewsBody';
import { NewsNotFoundError } from '@/lib/api/news';
import { getNewsPost } from '@/lib/api/server';
import { formatDate } from '@/lib/dateUtils';
import { ROUTES } from '@/lib/routes';
import {
    buildNewsJsonLd,
    buildNewsMetadata,
    pageTitle,
    serializeJsonLd,
} from '@/lib/seo';
import { NewsPost } from '@/types/news';
import { txt } from '@/nls/texts';

// Articles are rendered on first visit and then served from cache (ISR).
export const revalidate = 300;

export function generateStaticParams() {
    return [];
}

type Params = Promise<{ slug: string }>;

/** Null when the post does not exist or is not published. */
const loadPost = cache(async (slug: string): Promise<NewsPost | null> => {
    try {
        return await getNewsPost(slug);
    } catch (error) {
        if (error instanceof NewsNotFoundError) return null;
        throw error;
    }
});

export async function generateMetadata({
    params,
}: {
    params: Params;
}): Promise<Metadata> {
    const post = await loadPost((await params).slug);
    if (!post)
        return {
            title: pageTitle(txt.news.notFound),
            robots: { index: false, follow: false },
        };
    return buildNewsMetadata(post);
}

export default async function NewsPostPage({ params }: { params: Params }) {
    const post = await loadPost((await params).slug);
    if (!post) notFound();

    return (
        <>
            <Link
                href={ROUTES.news}
                className='flex items-center gap-2 self-start text-sm font-semibold uppercase hover:text-grey'
            >
                <FaArrowLeft /> {txt.news.back}
            </Link>
            <article className='flex flex-col gap-4 text-left'>
                <script
                    type='application/ld+json'
                    dangerouslySetInnerHTML={{
                        __html: serializeJsonLd(buildNewsJsonLd(post)),
                    }}
                />
                <p className='flex flex-wrap gap-x-2 text-sm text-grey'>
                    {post.published_at && (
                        <time dateTime={post.published_at}>
                            {formatDate(post.published_at)}
                        </time>
                    )}
                    <span>{post.author_name}</span>
                </p>
                <h1 className='text-3xl font-bold'>{post.title}</h1>
                {post.image_url && (
                    <img
                        src={post.image_url}
                        alt=''
                        className='max-h-96 w-full rounded-xl bg-primary-dark object-cover'
                    />
                )}
                <NewsBody content={post.content} />
            </article>
        </>
    );
}
