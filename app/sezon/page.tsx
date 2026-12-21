import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { CHIP_CLASS, eventTone } from '@/components/calendar/tierStyles';
import RankingWidget from '@/components/rankings/RankingWidget';
import { EmptyState } from '@/components/EmptyState';
import ArrowLink from '@/components/ui/ArrowLink';
import { Page, SectionHeader } from '@/components/ui/Page';
import { getCalendarEvents, soft } from '@/lib/api/server';
import { eventPlace } from '@/lib/calendar';
import { todayIsoDate } from '@/lib/dateUtils';
import { loadRankings, rankingsSearchKey } from '@/lib/lekko/rankings';
import { calendarEventAnchor, calendarPath, ROUTES } from '@/lib/routes';
import { seasonBounds, seasonYear } from '@/lib/season';
import { pageTitle, SITE_NAME } from '@/lib/seo';
import {
    parseRankingsState,
    rankingsParams,
    seasonRankingDefaults,
    type RankingPlace,
    type RankingsState,
    type SearchParams,
} from '@/lib/worldRankings';
import type { CalendarEvent } from '@/types/calendar';
import { txt } from '@/nls/texts';

const t = txt.season;

/** Places the switch offers; road events show only in the whole season. */
const SCOPES = ['hala', 'stadion'] as const satisfies readonly RankingPlace[];
const STATS_ANCHOR = '#statystyki-sezonu';

function preferredEvent(scope: RankingPlace | null, indoors: boolean): string {
    return scope === 'hala' || (scope === null && indoors)
        ? '60m-indoor'
        : '100m';
}

function seasonHref(
    state: RankingsState,
    scope: RankingPlace | null,
    defaultEvent: string
) {
    const params = rankingsParams(
        { ...state, list: 'season' },
        seasonRankingDefaults(defaultEvent)
    );
    if (scope) params.set('miejsce', scope);
    const query = params.toString();
    return query ? `${ROUTES.season}?${query}` : ROUTES.season;
}

async function SeasonRankings({
    search,
    year,
    scope,
    defaultEvent,
}: {
    search: string;
    year: number;
    scope: RankingPlace | null;
    defaultEvent: string;
}) {
    const ranking = await loadRankings(search, year, scope, defaultEvent);
    return (
        <RankingWidget
            ranking={ranking}
            seasonOnly
            formAction={`${ROUTES.season}${STATS_ANCHOR}`}
            hrefFor={(state) =>
                `${seasonHref(state, scope, defaultEvent)}${STATS_ANCHOR}`
            }
        />
    );
}

/** Months always on the timeline (January to September). */
const BASE_MONTHS = 9;
const LAST_INDOOR_MONTH = 3;
const FIRST_OUTDOOR_MONTH = 5;

export async function generateMetadata(): Promise<Metadata> {
    await connection();
    const year = String(seasonYear(todayIsoDate()));
    const title = t.title.replace('{year}', year);
    const description = t.description.replace('{year}', year);
    return {
        title: pageTitle(title),
        description,
        alternates: { canonical: ROUTES.season },
        openGraph: {
            type: 'website',
            url: ROUTES.season,
            title,
            description,
            siteName: SITE_NAME,
            locale: 'pl_PL',
        },
    };
}

function eventHref(event: CalendarEvent): string {
    return `${calendarPath(event.start_date.slice(0, 7))}#${calendarEventAnchor(event.id)}`;
}

export default async function SeasonPage({
    searchParams,
}: {
    searchParams: Promise<SearchParams>;
}) {
    // The season follows today's date: render per request.
    await connection();
    const today = todayIsoDate();
    const year = seasonYear(today);
    const { from, to } = seasonBounds(year);
    const params = await searchParams;
    const scope = SCOPES.find((place) => place === params.miejsce) ?? null;
    const indoors =
        year > Number(today.slice(0, 4)) ||
        Number(today.slice(5, 7)) <= LAST_INDOOR_MONTH;
    const defaultEvent = preferredEvent(scope, indoors);
    const state = parseRankingsState(
        params,
        null,
        seasonRankingDefaults(defaultEvent)
    );
    const rankingsSearch = rankingsSearchKey(params);

    const calendar = await soft(getCalendarEvents(from, to));
    const all = [...(calendar?.data ?? [])].sort((a, b) =>
        a.start_date.localeCompare(b.start_date)
    );
    const events = scope
        ? all.filter((event) => eventPlace(event) === scope)
        : all;
    const lastMonth = Math.max(
        BASE_MONTHS,
        ...events.map((event) => Number(event.start_date.slice(5, 7)))
    );
    const months = Array.from({ length: lastMonth }, (_, index) => index + 1);
    const scopes = [null, ...SCOPES].map((place) => ({
        key: place,
        label: place ? txt.calendar.places[place] : t.all,
        href: seasonHref(
            { ...state, page: 1 },
            place,
            preferredEvent(place, indoors)
        ),
    }));

    return (
        <>
            <header className='on-dark'>
                <div className='mx-auto flex max-w-[1120px] flex-wrap items-end justify-between gap-x-10 gap-y-6 px-4 py-9 text-left sm:px-6 sm:py-11'>
                    <div className='flex min-w-0 flex-[999_1_420px] flex-col gap-3'>
                        <h1 className='text-5xl leading-none uppercase sm:text-[64px]'>
                            {t.heading}{' '}
                            <span className='text-lime'>{year}</span>
                        </h1>
                        <p className='max-w-[560px] text-lg leading-normal text-on-dark-muted'>
                            {t.lead}
                        </p>
                    </div>
                    <nav
                        aria-label={t.scopeLabel}
                        className='flex flex-wrap rounded-lg bg-on-dark/10 p-1 text-[15px] font-bold uppercase'
                    >
                        {scopes.map(({ key, label, href }) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={
                                    key === scope ? 'true' : undefined
                                }
                                className={`inline-flex min-h-11 items-center rounded-md px-5 hover:no-underline ${
                                    key === scope
                                        ? 'on-lime text-on-lime hover:text-on-lime'
                                        : 'text-on-dark hover:text-lime'
                                }`}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </header>

            <Page className='gap-11'>
                {!calendar ? (
                    <EmptyState message={t.error} />
                ) : events.length === 0 ? (
                    <EmptyState message={scope ? t.emptyScope : t.empty} />
                ) : (
                    <section className='flex flex-col gap-3.5'>
                        <h2 className='text-[22px] uppercase'>{t.timeline}</h2>
                        <div className='table-scroll' tabIndex={0}>
                            <ol
                                className='grid min-w-[760px]'
                                style={{
                                    gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))`,
                                }}
                            >
                                {months.map((month) => {
                                    const key = `${year}-${String(month).padStart(2, '0')}`;
                                    const tint =
                                        month <= LAST_INDOOR_MONTH
                                            ? 'bg-tint'
                                            : month >= FIRST_OUTDOOR_MONTH &&
                                                month <= BASE_MONTHS
                                              ? 'bg-tint-lime'
                                              : '';
                                    return (
                                        <li
                                            key={key}
                                            className={`flex min-h-[132px] flex-col gap-1.5 border-r border-line px-2.5 py-3 last:border-r-0 ${tint}`}
                                        >
                                            <span className='text-xs font-bold uppercase'>
                                                {t.monthsShort[month - 1]}
                                            </span>
                                            {events
                                                .filter((event) =>
                                                    event.start_date.startsWith(
                                                        key
                                                    )
                                                )
                                                .map((event) => (
                                                    <Link
                                                        key={event.id}
                                                        href={eventHref(event)}
                                                        className={`rounded-[5px] px-1.5 py-1 text-xs leading-tight font-bold [overflow-wrap:anywhere] hover:underline pointer-coarse:flex pointer-coarse:min-h-11 pointer-coarse:items-center ${CHIP_CLASS[eventTone(event)]}`}
                                                    >
                                                        {event.name}
                                                    </Link>
                                                ))}
                                        </li>
                                    );
                                })}
                            </ol>
                        </div>
                        <div className='flex flex-wrap items-center gap-x-[18px] gap-y-1.5 text-[13px] text-muted'>
                            <span className='flex items-center gap-1.5'>
                                <span
                                    aria-hidden
                                    className='size-3.5 rounded border border-line-2 bg-tint'
                                />
                                {t.indoor}
                            </span>
                            <span className='flex items-center gap-1.5'>
                                <span
                                    aria-hidden
                                    className='size-3.5 rounded border border-line-2 bg-tint-lime'
                                />
                                {t.outdoor}
                            </span>
                            <ArrowLink
                                href={ROUTES.calendar}
                                className='ml-auto'
                            >
                                {t.fullCalendar}
                            </ArrowLink>
                        </div>
                    </section>
                )}

                <section
                    id='statystyki-sezonu'
                    aria-labelledby='statystyki-sezonu-tytul'
                    className='flex flex-col gap-4'
                >
                    <SectionHeader
                        id='statystyki-sezonu-tytul'
                        title={t.statsTitle}
                    />
                    <Suspense
                        fallback={<EmptyState message={t.statsLoading} />}
                    >
                        <SeasonRankings
                            search={rankingsSearch}
                            year={year}
                            scope={scope}
                            defaultEvent={defaultEvent}
                        />
                    </Suspense>
                </section>
            </Page>
        </>
    );
}
