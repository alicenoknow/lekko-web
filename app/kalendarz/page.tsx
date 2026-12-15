import type { Metadata } from 'next';
import Link from 'next/link';
import CalendarEventItem from '@/components/calendar/CalendarEventItem';
import CalendarMonthCard from '@/components/calendar/CalendarMonthCard';
import { EmptyState } from '@/components/EmptyState';
import AutoSubmitForm from '@/components/ui/AutoSubmitForm';
import { buttonClass, ButtonLink } from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { Page } from '@/components/ui/Page';
import { getBroadcasts, getCalendarEvents, soft } from '@/lib/api/server';
import {
    buildMonthGrid,
    CALENDAR_PLACES,
    eventsInMonth,
    filterEvents,
    isMonthKey,
    isPastEvent,
    monthLabel,
    parseCalendarFilters,
} from '@/lib/calendar';
import { todayIsoDate } from '@/lib/dateUtils';
import { calendarEventAnchor, calendarPath, ROUTES } from '@/lib/routes';
import { seasonBounds, seasonYear } from '@/lib/season';
import { pageTitle, SITE_NAME } from '@/lib/seo';
import { POLAND_RANKINGS_URL } from '@/lib/worldRankings';
import { CALENDAR_TIERS, CalendarEvent } from '@/types/calendar';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: pageTitle(txt.calendar.title),
    description: txt.calendar.description,
    alternates: { canonical: ROUTES.calendar },
    openGraph: {
        type: 'website',
        url: ROUTES.calendar,
        title: txt.calendar.title,
        description: txt.calendar.description,
        siteName: SITE_NAME,
        locale: 'pl_PL',
    },
};

type SearchParams = { [key: string]: string | string[] | undefined };

const SELECT_CLASS = 'field-input min-h-11 w-auto py-2 text-sm';

/** The month to show: `month` wins unless another season was picked. */
function resolveMonth(params: SearchParams, currentMonth: string): string {
    const month =
        typeof params.month === 'string' && isMonthKey(params.month)
            ? params.month
            : currentMonth;
    const season = Number(params.sezon);
    if (!Number.isInteger(season) || season < 2000 || season > 2100)
        return month;
    if (seasonYear(`${month}-01`) === season) return month;
    return seasonYear(`${currentMonth}-01`) === season
        ? currentMonth
        : `${season}-01`;
}

function EventList({
    events,
    today,
    withBroadcast,
}: {
    events: readonly CalendarEvent[];
    today: string;
    withBroadcast: ReadonlySet<number>;
}) {
    return (
        <ul className='flex flex-col gap-3'>
            {events.map((event) => (
                <CalendarEventItem
                    key={event.id}
                    event={event}
                    isPast={isPastEvent(event, today)}
                    hasBroadcast={withBroadcast.has(event.id)}
                />
            ))}
        </ul>
    );
}

export default async function CalendarPage({
    searchParams,
}: {
    searchParams: Promise<SearchParams>;
}) {
    const params = await searchParams;
    const today = todayIsoDate();
    const currentMonth = today.slice(0, 7);
    const currentSeason = seasonYear(today);
    const month = resolveMonth(params, currentMonth);
    const season = seasonYear(`${month}-01`);
    const filters = parseCalendarFilters(params);

    // One read covers the grid (with padding days) and the rest of the season.
    const weeks = buildMonthGrid(month);
    const from = weeks[0]![0]!.date;
    const gridEnd = weeks[weeks.length - 1]![6]!.date;
    const seasonEnd = seasonBounds(season).to;
    const to = gridEnd > seasonEnd ? gridEnd : seasonEnd;
    const [calendar, broadcasts] = await Promise.all([
        getCalendarEvents(from, to),
        soft(getBroadcasts(from, to)),
    ]);
    const events = filterEvents(calendar.data, filters);
    const monthEvents = eventsInMonth(events, month);
    const inMonth = new Set(monthEvents.map((event) => event.id));
    const later = events
        .filter(
            (event) =>
                !inMonth.has(event.id) &&
                event.start_date > `${month}-31` &&
                event.start_date <= seasonEnd
        )
        .sort((a, b) => a.start_date.localeCompare(b.start_date));
    const withBroadcast = new Set(
        (broadcasts?.data ?? []).map((item) => item.calendar_event_id)
    );
    const seasons = [
        ...new Set([currentSeason, currentSeason - 1, season]),
    ].sort((a, b) => b - a);
    const filtered = Boolean(filters.place || filters.tier);

    return (
        <Page className='gap-5'>
            <header className='flex flex-wrap items-center justify-between gap-x-5 gap-y-3'>
                <h1 className='text-[32px] leading-tight uppercase sm:text-4xl'>
                    {txt.calendar.title}
                </h1>
                <AutoSubmitForm
                    action={ROUTES.calendar}
                    method='get'
                    aria-label={txt.calendar.filters.label}
                    className='flex flex-wrap items-center gap-2'
                >
                    <input type='hidden' name='month' value={month} />
                    <select
                        name='sezon'
                        aria-label={txt.calendar.filters.season}
                        defaultValue={season}
                        className={SELECT_CLASS}
                    >
                        {seasons.map((year) => (
                            <option key={year} value={year}>
                                {txt.calendar.filters.seasonOption.replace(
                                    '{year}',
                                    String(year)
                                )}
                            </option>
                        ))}
                    </select>
                    <select
                        name='miejsce'
                        aria-label={txt.calendar.filters.place}
                        defaultValue={filters.place ?? ''}
                        className={SELECT_CLASS}
                    >
                        <option value=''>
                            {txt.calendar.filters.allPlaces}
                        </option>
                        {CALENDAR_PLACES.map((place) => (
                            <option key={place} value={place}>
                                {txt.calendar.places[place]}
                            </option>
                        ))}
                    </select>
                    <select
                        name='klasa'
                        aria-label={txt.calendar.filters.tier}
                        defaultValue={filters.tier ?? ''}
                        className={SELECT_CLASS}
                    >
                        <option value=''>
                            {txt.calendar.filters.allTiers}
                        </option>
                        {CALENDAR_TIERS.map((tier) => (
                            <option key={tier} value={tier}>
                                {txt.calendar.tiers[tier]}
                            </option>
                        ))}
                    </select>
                    <noscript>
                        <button
                            type='submit'
                            className={buttonClass('primary', 'sm')}
                        >
                            {txt.calendar.filters.apply}
                        </button>
                    </noscript>
                </AutoSubmitForm>
            </header>

            <CalendarMonthCard
                month={month}
                events={events}
                today={today}
                monthHref={(target) =>
                    calendarPath(target, currentMonth, filters)
                }
                eventHref={(event) => `#${calendarEventAnchor(event.id)}`}
            />
            {month !== currentMonth && (
                <Link
                    href={calendarPath(currentMonth, currentMonth, filters)}
                    className='inline-flex min-h-11 items-center self-start text-sm font-bold uppercase'
                >
                    {txt.calendar.backToToday}
                </Link>
            )}

            <div className='flex flex-wrap items-start gap-7 pt-2'>
                <div className='flex min-w-0 flex-[999_1_560px] flex-col gap-7'>
                    <section className='flex flex-col gap-3'>
                        <h2 className='text-xl uppercase'>
                            {txt.calendar.eventsIn.replace(
                                '{month}',
                                monthLabel(month).toLowerCase()
                            )}
                        </h2>
                        {monthEvents.length === 0 ? (
                            <EmptyState
                                message={
                                    filtered
                                        ? txt.calendar.emptyFiltered
                                        : txt.calendar.emptyMonth
                                }
                            />
                        ) : (
                            <EventList
                                events={monthEvents}
                                today={today}
                                withBroadcast={withBroadcast}
                            />
                        )}
                    </section>
                    {later.length > 0 && (
                        <section className='flex flex-col gap-3'>
                            <h2 className='text-xl uppercase'>
                                {txt.calendar.laterInSeason}
                            </h2>
                            <EventList
                                events={later}
                                today={today}
                                withBroadcast={withBroadcast}
                            />
                        </section>
                    )}
                </div>

                <aside className='flex min-w-0 flex-[1_1_300px] flex-col gap-4 lg:pt-10'>
                    <Card className='flex flex-col items-start gap-3'>
                        <h2 className='text-xl'>
                            {txt.calendar.polishMeetings}
                        </h2>
                        <p className='text-sm leading-normal text-muted'>
                            {txt.calendar.polishMeetingsLead}
                        </p>
                        <ButtonLink
                            href={POLAND_RANKINGS_URL}
                            external
                            variant='outline'
                            size='sm'
                        >
                            {txt.calendar.openLekko}
                        </ButtonLink>
                    </Card>
                </aside>
            </div>
        </Page>
    );
}
