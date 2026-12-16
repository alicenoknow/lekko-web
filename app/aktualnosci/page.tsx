import type { Metadata } from 'next';
import Form from 'next/form';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import NextEventCard from '@/components/calendar/NextEventCard';
import NewsCard from '@/components/news/NewsCard';
import PaginationLinks from '@/components/navigation/PaginationLinks';
import { EmptyState } from '@/components/EmptyState';
import { Button, buttonClass } from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import FilterPills from '@/components/ui/FilterPills';
import { Page, PageHeader } from '@/components/ui/Page';
import {
    getCalendarEvents,
    getNews,
    searchPublishedNews,
    soft,
} from '@/lib/api/server';
import { addDays } from '@/lib/broadcasts';
import { upcomingEvents } from '@/lib/calendar';
import { formatDate, todayIsoDate } from '@/lib/dateUtils';
import { NEWS_LIST_FILTERS, newsCategoryPlural } from '@/lib/newsCategories';
import { newsListPath, newsPostPath, ROUTES } from '@/lib/routes';
import { pageTitle, SITE_NAME } from '@/lib/seo';
import { isNewsCategory, NewsCategory } from '@/types/news';
import { txt } from '@/nls/texts';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const SUMMARY_LINKS = 4;
const SEARCH_MAX_LENGTH = 120;

function first(value: string | string[] | undefined): string | undefined {
    return Array.isArray(value) ? value[0] : value;
}

function parsePage(value: string | string[] | undefined): number {
    const parsed = Number.parseInt(first(value) ?? '', 10);
    return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
}

function parseCategory(
    value: string | string[] | undefined
): NewsCategory | undefined {
    const category = first(value);
    return isNewsCategory(category) ? category : undefined;
}

function parseSearch(value: string | string[] | undefined): string {
    return first(value)?.trim().slice(0, SEARCH_MAX_LENGTH) ?? '';
}

export async function generateMetadata({
    searchParams,
}: {
    searchParams: SearchParams;
}): Promise<Metadata> {
    const params = await searchParams;
    const page = parsePage(params.page);
    const category = parseCategory(params.kategoria);
    const query = parseSearch(params.szukaj);
    const title = [
        category ? newsCategoryPlural(category) : txt.news.title,
        page > 1 && `${txt.events.page.toLowerCase()} ${page}`,
    ]
        .filter(Boolean)
        .join(' – ');
    const url = newsListPath(query ? 1 : page, category);
    return {
        title: pageTitle(title),
        description: txt.news.description,
        alternates: { canonical: url },
        ...(query && { robots: { index: false } }),
        openGraph: {
            type: 'website',
            url,
            title,
            description: txt.news.description,
            siteName: SITE_NAME,
            locale: 'pl_PL',
        },
    };
}

export default async function NewsPage({
    searchParams,
}: {
    searchParams: SearchParams;
}) {
    const params = await searchParams;
    const page = parsePage(params.page);
    const category = parseCategory(params.kategoria);
    const query = parseSearch(params.szukaj);
    const today = todayIsoDate();

    const [{ data: posts, pagination_info }, summaries, calendar] =
        await Promise.all([
            query
                ? searchPublishedNews(query, page, category)
                : getNews(page, category),
            query ? null : soft(getNews(1, 'podsumowanie')),
            query ? null : soft(getCalendarEvents(today, addDays(today, 120))),
        ]);
    if (pagination_info.is_out_of_range_page && page > 1)
        redirect(newsListPath(1, category, query));

    // The newest weekly summary leads the unfiltered first page.
    const featured =
        page === 1 && !category ? (summaries?.data[0] ?? null) : null;
    const cards = posts.filter((post) => post.id !== featured?.id);
    const nextEvent = upcomingEvents(calendar?.data ?? [], today)[0];
    const summaryLinks = (summaries?.data ?? []).slice(0, SUMMARY_LINKS);

    return (
        <Page>
            <PageHeader
                title={category ? newsCategoryPlural(category) : txt.news.title}
                lead={txt.news.lead}
            >
                <Form
                    action={ROUTES.news}
                    role='search'
                    className='flex max-w-lg items-center gap-2'
                >
                    {category && (
                        <input
                            type='hidden'
                            name='kategoria'
                            value={category}
                        />
                    )}
                    <input
                        key={query}
                        type='search'
                        name='szukaj'
                        className='field-input min-w-0 flex-1'
                        aria-label={txt.news.searchLabel}
                        placeholder={txt.news.searchLabel}
                        defaultValue={query}
                        maxLength={SEARCH_MAX_LENGTH}
                    />
                    <Button type='submit' variant='primary' size='sm'>
                        {txt.news.search}
                    </Button>
                    {query && (
                        <Link
                            href={newsListPath(1, category)}
                            className='inline-flex min-h-11 items-center px-1 text-sm font-bold'
                        >
                            {txt.news.clearSearch}
                        </Link>
                    )}
                </Form>
                <FilterPills
                    label={txt.news.filterLabel}
                    options={[
                        {
                            href: newsListPath(1, undefined, query),
                            label: txt.news.all,
                            active: !category,
                        },
                        ...NEWS_LIST_FILTERS.map((option) => ({
                            href: newsListPath(1, option, query),
                            label: newsCategoryPlural(option),
                            active: option === category,
                        })),
                    ]}
                />
            </PageHeader>

            {featured && (
                <article className='on-dark flex flex-col items-start gap-3 rounded-xl p-6 sm:p-8'>
                    {featured.published_at && (
                        <time
                            dateTime={featured.published_at}
                            className='text-[13px] text-on-dark-muted'
                        >
                            {formatDate(featured.published_at)}
                        </time>
                    )}
                    <h2 className='text-[28px] leading-[1.1] uppercase sm:text-[34px]'>
                        {featured.title}
                    </h2>
                    <p className='max-w-[680px] text-[17px] leading-normal text-on-dark-muted'>
                        {featured.excerpt}
                    </p>
                    <Link
                        href={newsPostPath(featured.slug)}
                        className={buttonClass(
                            'lime',
                            'md',
                            'mt-1.5 text-[15px]'
                        )}
                    >
                        {txt.news.readSummary}
                    </Link>
                </article>
            )}

            <div className='flex flex-wrap items-start gap-7'>
                <div className='flex min-w-0 flex-[999_1_560px] flex-col gap-6'>
                    {cards.length === 0 ? (
                        <EmptyState
                            message={
                                query
                                    ? txt.news.emptySearch
                                    : category
                                      ? txt.news.emptyCategory
                                      : txt.news.empty
                            }
                        />
                    ) : (
                        <div className='flex flex-wrap gap-5'>
                            {cards.map((post) => (
                                <NewsCard
                                    key={post.id}
                                    post={post}
                                    headingLevel='h2'
                                />
                            ))}
                        </div>
                    )}
                    {pagination_info.total_pages > 1 && (
                        <PaginationLinks
                            pagination={pagination_info}
                            hrefFor={(target) =>
                                newsListPath(target, category, query)
                            }
                        />
                    )}
                </div>

                {(summaryLinks.length > 0 || nextEvent) && (
                    <aside className='flex min-w-0 flex-[1_1_280px] flex-col gap-4'>
                        {summaryLinks.length > 0 && (
                            <Card
                                as='section'
                                tone='dark'
                                className='flex flex-col gap-3'
                            >
                                <h2 className='font-sans text-xs tracking-[1px] text-lime uppercase'>
                                    {txt.news.summaries}
                                </h2>
                                <ul className='flex flex-col'>
                                    {summaryLinks.map((post) => (
                                        <li key={post.id}>
                                            <Link
                                                href={newsPostPath(post.slug)}
                                                className='flex flex-col gap-0.5 border-t border-on-dark/20 py-3 text-on-dark'
                                            >
                                                <span className='font-bold'>
                                                    {post.title}
                                                </span>
                                                {post.published_at && (
                                                    <time
                                                        dateTime={
                                                            post.published_at
                                                        }
                                                        className='text-sm text-on-dark-muted'
                                                    >
                                                        {formatDate(
                                                            post.published_at
                                                        )}
                                                    </time>
                                                )}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </Card>
                        )}
                        {nextEvent && <NextEventCard event={nextEvent} />}
                    </aside>
                )}
            </div>
        </Page>
    );
}
