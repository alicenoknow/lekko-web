import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { CHIP_CLASS, isChampionship } from '@/components/calendar/tierStyles';
import HeroTrack from '@/components/home/HeroTrack';
import NewsCard from '@/components/news/NewsCard';
import ArrowLink from '@/components/ui/ArrowLink';
import { buttonClass } from '@/components/ui/Button';
import { EmptyState } from '@/components/EmptyState';
import FilterPills from '@/components/ui/FilterPills';
import { SectionHeader } from '@/components/ui/Page';
import { getCalendarEvents, getNews, soft } from '@/lib/api/server';
import { addDays } from '@/lib/broadcasts';
import { upcomingEvents } from '@/lib/calendar';
import { formatDayMonth, todayIsoDate } from '@/lib/dateUtils';
import { NEWS_LIST_FILTERS, newsCategoryPlural } from '@/lib/newsCategories';
import { newsListPath, newsPostPath, ROUTES } from '@/lib/routes';
import { seasonYear } from '@/lib/season';
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from '@/lib/seo';
import { txt } from '@/nls/texts';

const t = txt.home;

export const metadata: Metadata = {
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    alternates: { canonical: absoluteUrl(ROUTES.home) },
};

const UPCOMING_DAYS = 120;
const UPCOMING_COUNT = 3;
const HOME_NEWS_COUNT = 3;

export default async function Home() {
    // "Today" drives every block: render per request, not at build.
    await connection();
    const today = todayIsoDate();

    const [news, laterEvents] = await Promise.all([
        soft(getNews(1)),
        soft(getCalendarEvents(today, addDays(today, UPCOMING_DAYS))),
    ]);

    const posts = news?.data ?? [];
    const lead = posts.find((p) => p.category === 'podsumowanie') ?? posts[0];
    const cards = posts
        .filter((p) => p.id !== lead?.id)
        .slice(0, HOME_NEWS_COUNT);
    const upcoming = upcomingEvents(laterEvents?.data ?? [], today).slice(
        0,
        UPCOMING_COUNT
    );
    const season = seasonYear(today);

    return (
        <>
            <header className='on-dark relative overflow-hidden'>
                <HeroTrack />
                <div className='relative mx-auto flex max-w-[1120px] flex-wrap gap-10 px-4 pt-14 pb-12 text-left sm:px-6 sm:pt-[76px] sm:pb-[68px]'>
                    <div className='flex min-w-0 flex-[0_1_560px] flex-col items-start gap-4'>
                        {lead ? (
                            <>
                                <h1 className='text-4xl leading-[1.05] uppercase [overflow-wrap:anywhere] sm:text-[52px]'>
                                    {lead.title}
                                </h1>
                                <p className='max-w-[560px] text-lg leading-normal text-on-dark-muted'>
                                    {lead.excerpt}
                                </p>
                                <Link
                                    href={newsPostPath(lead.slug)}
                                    className={buttonClass('lime', 'lg', 'mt-2')}
                                >
                                    {txt.news.readMore}
                                </Link>
                            </>
                        ) : (
                            <>
                                <h1 className='text-4xl leading-[1.05] uppercase sm:text-[52px]'>
                                    {SITE_NAME}
                                </h1>
                                <p className='max-w-[560px] text-lg leading-normal text-on-dark-muted'>
                                    {t.heroFallbackLead}
                                </p>
                                <Link
                                    href={ROUTES.calendar}
                                    className={buttonClass('lime', 'lg', 'mt-2')}
                                >
                                    {txt.calendar.title}
                                </Link>
                            </>
                        )}
                    </div>
                </div>
                {upcoming.length > 0 && (
                    <div className='relative border-t border-on-dark/15 bg-ink-deep'>
                        <div className='mx-auto grid max-w-[1120px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-2 text-left sm:px-6 lg:grid-cols-[auto_minmax(0,1fr)_auto]'>
                            <h2 className='font-sans text-xs font-bold tracking-[1px] text-lime uppercase'>
                                {t.upcoming}
                            </h2>
                            <ul className='col-span-2 col-start-1 row-start-2 grid gap-x-4 gap-y-2 pb-2 sm:auto-cols-fr sm:grid-flow-col lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:pb-0'>
                                {upcoming.map((event) => (
                                    <li
                                        key={event.id}
                                        className='flex min-w-0 items-center gap-2 text-[15px] leading-tight'
                                    >
                                        <time
                                            dateTime={event.start_date}
                                            className={`shrink-0 rounded-md px-2 py-[3px] text-xs font-bold whitespace-nowrap uppercase ${isChampionship(event) ? CHIP_CLASS.lime : 'bg-on-dark text-on-lime'}`}
                                        >
                                            {formatDayMonth(event.start_date)}
                                        </time>
                                        <strong className='min-w-0 [overflow-wrap:anywhere]'>
                                            {event.name}
                                        </strong>
                                    </li>
                                ))}
                            </ul>
                            <ArrowLink
                                href={ROUTES.calendar}
                                className='col-start-2 row-start-1 justify-self-end whitespace-nowrap lg:col-start-3'
                            >
                                {t.fullCalendar}
                            </ArrowLink>
                        </div>
                    </div>
                )}
            </header>

            <div className='mx-auto flex w-full max-w-[1120px] flex-col gap-14 px-4 pt-12 pb-16 text-left sm:px-6'>
                <section className='flex flex-col gap-5'>
                    <SectionHeader title={txt.news.title}>
                        <FilterPills
                            label={txt.news.filterLabel}
                            options={[
                                {
                                    href: ROUTES.news,
                                    label: t.latest,
                                    active: true,
                                },
                                ...NEWS_LIST_FILTERS.filter(
                                    (c) => c !== 'transmisje'
                                ).map((category) => ({
                                    href: newsListPath(1, category),
                                    label: newsCategoryPlural(category),
                                })),
                            ]}
                        />
                    </SectionHeader>
                    {cards.length === 0 ? (
                        <EmptyState message={txt.news.empty} />
                    ) : (
                        <div className='flex flex-wrap gap-5'>
                            {cards.map((post) => (
                                <NewsCard
                                    key={post.id}
                                    post={post}
                                    className='flex-[1_1_300px]'
                                />
                            ))}
                        </div>
                    )}
                </section>

                <section className='flex flex-col gap-5'>
                    <SectionHeader title={t.more} />
                    <div className='flex flex-wrap gap-5'>
                        <Link
                            href={ROUTES.rankings}
                            className='flex min-h-[150px] min-w-0 flex-[1_1_240px] flex-col gap-2 rounded-xl bg-accent p-6 text-on-dark hover:text-on-dark'
                        >
                            <span className='text-[22px] font-bold uppercase'>
                                {txt.worldRankings.title}
                            </span>
                            <span className='text-[15px] leading-snug text-on-accent-muted'>
                                {t.rankingsLead}
                            </span>
                        </Link>
                        <Link
                            href={ROUTES.venues}
                            className='flex min-h-[150px] min-w-0 flex-[1_1_240px] flex-col gap-2 rounded-xl bg-ink p-6 text-on-dark hover:text-on-dark'
                        >
                            <span className='text-[22px] font-bold uppercase'>
                                {txt.venues.title}
                            </span>
                            <span className='text-[15px] leading-snug text-on-dark-muted'>
                                {t.venuesLead}
                            </span>
                        </Link>
                        <Link
                            href={ROUTES.season}
                            className='flex min-h-[150px] min-w-0 flex-[1_1_240px] flex-col gap-2 rounded-xl bg-lime p-6 text-on-lime hover:text-on-lime'
                        >
                            <span className='text-[22px] font-bold uppercase'>
                                {t.seasonTitle.replace('{year}', String(season))}
                            </span>
                            <span className='text-[15px] leading-snug'>
                                {t.seasonLead}
                            </span>
                        </Link>
                    </div>
                </section>
            </div>
        </>
    );
}
