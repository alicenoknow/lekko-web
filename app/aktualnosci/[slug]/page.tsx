import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import NewsBody from '@/components/news/NewsBody';
import NewsCard from '@/components/news/NewsCard';
import NewsCategoryBadge from '@/components/news/NewsCategoryBadge';
import { ButtonLink } from '@/components/ui/Button';
import { Page } from '@/components/ui/Page';
import PictureSlot from '@/components/ui/PictureSlot';
import { NewsNotFoundError } from '@/lib/api/news';
import { getCalendarEvent, getNews, getNewsPost, soft } from '@/lib/api/server';
import { formatDate } from '@/lib/dateUtils';
import { hasOwnLead } from '@/lib/news';
import { newsCategoryPlural, readingMinutes } from '@/lib/newsCategories';
import { newsListPath, ROUTES } from '@/lib/routes';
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

const RELATED_COUNT = 2;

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

    // Extras around the text; the article renders without them.
    const [event, latest] = await Promise.all([
        post.calendar_event_id
            ? soft(getCalendarEvent(post.calendar_event_id))
            : null,
        soft(getNews(1)),
    ]);
    const related = (latest?.data ?? [])
        .filter((item) => item.id !== post.id)
        .slice(0, RELATED_COUNT);

    return (
        <Page width='narrow' className='gap-5'>
            <script
                type='application/ld+json'
                dangerouslySetInnerHTML={{
                    __html: serializeJsonLd(buildNewsJsonLd(post)),
                }}
            />
            <nav
                aria-label={txt.news.breadcrumb}
                className='text-[13px] text-muted'
            >
                <Link
                    href={ROUTES.news}
                    className='inline-flex min-h-11 items-center'
                >
                    {txt.news.title}
                </Link>{' '}
                /{' '}
                <Link
                    href={newsListPath(1, post.category)}
                    className='inline-flex min-h-11 items-center'
                >
                    {newsCategoryPlural(post.category)}
                </Link>
            </nav>
            <article className='flex flex-col gap-5'>
                <div className='flex flex-wrap items-center gap-2.5'>
                    <NewsCategoryBadge category={post.category} />
                    <p className='text-sm text-muted'>
                        {post.published_at && (
                            <>
                                <time dateTime={post.published_at}>
                                    {formatDate(post.published_at)}
                                </time>{' '}
                                ·{' '}
                            </>
                        )}
                        {post.author_name} ·{' '}
                        {txt.news.readingTime.replace(
                            '{minutes}',
                            String(readingMinutes(post.content))
                        )}
                    </p>
                </div>
                <h1 className='text-[34px] leading-[1.08] [overflow-wrap:anywhere] sm:text-[44px]'>
                    {post.title}
                </h1>
                {hasOwnLead(post.excerpt, post.content) && (
                    <p className='text-xl leading-[1.55] text-muted'>
                        {post.excerpt}
                    </p>
                )}
                {post.image_url && (
                    <PictureSlot src={post.image_url} alt='' priority />
                )}
                <NewsBody content={post.content} />

                {event && (
                    <aside className='flex flex-wrap items-center justify-between gap-x-5 gap-y-3 rounded-xl border-2 border-link bg-surface p-5'>
                        <div className='flex min-w-0 flex-[999_1_280px] flex-col gap-1'>
                            <h2 className='font-sans text-xs font-bold tracking-[1px] text-link uppercase'>
                                {txt.news.eventBox}
                            </h2>
                            <p className='text-lg font-bold'>
                                {event.name}, {event.location}
                            </p>
                        </div>
                        <div className='flex flex-wrap gap-2'>
                            {event.results_url && (
                                <ButtonLink
                                    href={event.results_url}
                                    external
                                    size='sm'
                                >
                                    {txt.news.eventResults}
                                </ButtonLink>
                            )}
                            {event.details_url && (
                                <ButtonLink
                                    href={event.details_url}
                                    external
                                    variant='outline'
                                    size='sm'
                                >
                                    {txt.news.eventDetails}
                                </ButtonLink>
                            )}
                            <ButtonLink
                                href={ROUTES.calendar}
                                variant='outline'
                                size='sm'
                            >
                                {txt.calendar.title}
                            </ButtonLink>
                        </div>
                    </aside>
                )}
            </article>

            {related.length > 0 && (
                <section className='mt-3 flex flex-col gap-4 border-t-2 border-fg pt-6'>
                    <h2 className='text-[22px] uppercase'>
                        {txt.news.readAlso}
                    </h2>
                    <div className='flex flex-wrap gap-5'>
                        {related.map((item) => (
                            <NewsCard key={item.id} post={item} />
                        ))}
                    </div>
                </section>
            )}
        </Page>
    );
}
