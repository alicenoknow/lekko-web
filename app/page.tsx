import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import CalendarMonthCard from '@/components/calendar/CalendarMonthCard';
import { CHIP_CLASS } from '@/components/calendar/tierStyles';
import HeroTrack from '@/components/home/HeroTrack';
import NewsCard from '@/components/news/NewsCard';
import NewsCategoryBadge from '@/components/news/NewsCategoryBadge';
import ArrowLink from '@/components/ui/ArrowLink';
import { buttonClass } from '@/components/ui/Button';
import { EmptyState } from '@/components/EmptyState';
import FilterPills from '@/components/ui/FilterPills';
import { SectionHeader } from '@/components/ui/Page';
import {
    getBroadcasts,
    getCalendarEvents,
    getNews,
    soft,
} from '@/lib/api/server';
import { addDays, formatDayHeading, formatTime } from '@/lib/broadcasts';
import { buildMonthGrid, upcomingEvents } from '@/lib/calendar';
import { formatDayMonth, todayIsoDate } from '@/lib/dateUtils';
import { NEWS_LIST_FILTERS, newsCategoryPlural } from '@/lib/newsCategories';
import {
    calendarEventAnchor,
    calendarPath,
    newsListPath,
    newsPostPath,
    ROUTES,
} from '@/lib/routes';
import { seasonYear } from '@/lib/season';
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from '@/lib/seo';
import { isChampionship } from '@/components/calendar/tierStyles';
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
    const month = today.slice(0, 7);
    const weeks = buildMonthGrid(month);

    // Every block is optional: the page still renders when one call fails.
    const [news, monthEvents, laterEvents, weekBroadcasts] = await Promise.all([
        soft(getNews(1)),
        soft(
            getCalendarEvents(
                weeks[0]![0]!.date,
                weeks[weeks.length - 1]![6]!.date
            )
        ),
        soft(getCalendarEvents(today, addDays(today, UPCOMING_DAYS))),
        soft(getBroadcasts(today, addDays(today, 6))),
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
    const broadcasts = [...(weekBroadcasts?.data ?? [])].sort(
        (a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at)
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
                                <NewsCategoryBadge category={lead.category} />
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
                        <div className='mx-auto flex max-w-[1120px] flex-wrap items-center gap-x-7 gap-y-2.5 px-4 py-3.5 text-left sm:px-6'>
                            <h2 className='font-sans text-xs font-bold tracking-[1px] text-lime uppercase'>
                                {t.upcoming}
                            </h2>
                            <ul className='contents'>
                                {upcoming.map((event) => (
                                    <li
                                        key={event.id}
                                        className='flex items-center gap-2 text-[15px]'
                                    >
                                        <time
                                            dateTime={event.start_date}
                                            className={`rounded-md px-2 py-[3px] text-xs font-bold uppercase ${isChampionship(event) ? CHIP_CLASS.lime : 'bg-on-dark text-on-lime'}`}
                                        >
                                            {formatDayMonth(event.start_date)}
                                        </time>
                                        <strong>{event.name}</strong>
                                    </li>
                                ))}
                            </ul>
                            <ArrowLink
                                href={ROUTES.calendar}
                                className='sm:ml-auto'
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
                        <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
                            <ArrowLink href={ROUTES.news}>
                                {t.allArticles}
                            </ArrowLink>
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
                        </div>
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

                {monthEvents && (
                    <section className='flex flex-col gap-5'>
                        <SectionHeader title={txt.calendar.title}>
                            <ArrowLink href={ROUTES.calendar}>
                                {t.calendarLink}
                            </ArrowLink>
                        </SectionHeader>
                        <CalendarMonthCard
                            month={month}
                            events={monthEvents.data}
                            today={today}
                            headingLevel='h3'
                            monthHref={(key) => calendarPath(key, month)}
                            eventHref={(event) =>
                                `${ROUTES.calendar}#${calendarEventAnchor(event.id)}`
                            }
                        />
                    </section>
                )}

                <section className='flex flex-col gap-5'>
                    <SectionHeader title={t.broadcastsWeek}>
                        <ArrowLink href={ROUTES.broadcasts}>
                            {t.allBroadcasts}
                        </ArrowLink>
                    </SectionHeader>
                    {broadcasts.length === 0 ? (
                        <EmptyState message={t.noBroadcasts} />
                    ) : (
                        <ul className='overflow-hidden rounded-xl border border-line bg-surface'>
                            {broadcasts.map((broadcast) => (
                                <li
                                    key={broadcast.id}
                                    className='flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line px-5 py-4 last:border-b-0'
                                >
                                    <time
                                        dateTime={broadcast.starts_at}
                                        className='flex-[0_0_190px] font-bold first-letter:uppercase'
                                    >
                                        {formatDayHeading(
                                            todayIsoDate(
                                                new Date(broadcast.starts_at)
                                            )
                                        )}{' '}
                                        · {formatTime(broadcast.starts_at)}
                                    </time>
                                    <span className='min-w-0 flex-[999_1_260px] text-[17px] font-bold'>
                                        {broadcast.event.name},{' '}
                                        {broadcast.event.location}
                                    </span>
                                    <span className='rounded-md bg-ground px-2.5 py-1 text-sm'>
                                        {broadcast.channel}
                                    </span>
                                </li>
                            ))}
                        </ul>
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

                <section className='flex flex-col gap-5'>
                    <SectionHeader title={t.fun} />
                    <div className='flex flex-wrap gap-5'>
                        <div className='flex min-w-0 flex-[2_1_420px] flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-fg bg-surface p-6'>
                            <div className='flex min-w-0 flex-[1_1_240px] flex-col gap-1.5'>
                                <h3 className='font-sans text-[22px] font-bold uppercase'>
                                    {txt.typer}
                                </h3>
                                <p className='text-[15px] leading-snug text-muted-2'>
                                    {t.typerLead}
                                </p>
                            </div>
                            <Link
                                href={ROUTES.typer}
                                className={buttonClass('primary', 'lg')}
                            >
                                {t.typerCta}
                            </Link>
                        </div>
                        <div className='flex min-w-0 flex-[1_1_240px] flex-col gap-1.5 rounded-xl border border-line bg-surface p-6'>
                            <h3 className='font-sans text-lg font-bold uppercase'>
                                {t.funCardTitle}
                            </h3>
                            <p className='text-[15px] leading-snug text-muted-2'>
                                {t.funCardLead}
                            </p>
                            <Link
                                href={ROUTES.fun}
                                className='mt-auto flex min-h-11 items-end text-sm font-bold uppercase'
                                aria-label={`${t.see}: ${t.funCardTitle}`}
                            >
                                {t.see}
                            </Link>
                        </div>
                        <div className='flex min-w-0 flex-[1_1_240px] flex-col gap-1.5 rounded-xl border border-line bg-surface p-6'>
                            <h3 className='font-sans text-lg font-bold uppercase'>
                                {txt.nav.other}
                            </h3>
                            <p className='text-[15px] leading-snug text-muted-2'>
                                {t.otherCardLead}
                            </p>
                            <Link
                                href={ROUTES.other}
                                className='mt-auto flex min-h-11 items-end text-sm font-bold uppercase'
                                aria-label={`${t.see}: ${txt.nav.other}`}
                            >
                                {t.see}
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}
