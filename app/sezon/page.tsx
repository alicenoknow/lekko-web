import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import CalendarEventItem from '@/components/calendar/CalendarEventItem';
import {
    CHIP_CLASS,
    eventTone,
    isChampionship,
} from '@/components/calendar/tierStyles';
import { EmptyState } from '@/components/EmptyState';
import ArrowLink from '@/components/ui/ArrowLink';
import { buttonClass } from '@/components/ui/Button';
import { Page } from '@/components/ui/Page';
import { getBroadcasts, getCalendarEvents, soft } from '@/lib/api/server';
import {
    CalendarPlace,
    eventPlace,
    isCalendarPlace,
    isPastEvent,
} from '@/lib/calendar';
import { formatDateRange, todayIsoDate } from '@/lib/dateUtils';
import { calendarEventAnchor, calendarPath, ROUTES } from '@/lib/routes';
import { seasonBounds, seasonYear } from '@/lib/season';
import { pageTitle, SITE_NAME } from '@/lib/seo';
import { CALENDAR_TIERS, CalendarEvent } from '@/types/calendar';
import { txt } from '@/nls/texts';

const t = txt.season;

/** Places the switch offers; road events show only in the whole season. */
const SCOPES = ['hala', 'stadion'] as const satisfies readonly CalendarPlace[];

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
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    // The season follows today's date: render per request.
    await connection();
    const today = todayIsoDate();
    const year = seasonYear(today);
    const { from, to } = seasonBounds(year);
    const param = (await searchParams).miejsce;
    const scope =
        isCalendarPlace(param) && (SCOPES as readonly string[]).includes(param)
            ? param
            : null;

    const [calendar, broadcasts] = await Promise.all([
        soft(getCalendarEvents(from, to)),
        soft(getBroadcasts(from, to)),
    ]);
    const all = [...(calendar?.data ?? [])].sort((a, b) =>
        a.start_date.localeCompare(b.start_date)
    );
    const events = scope
        ? all.filter((event) => eventPlace(event) === scope)
        : all;
    const withBroadcast = new Set(
        (broadcasts?.data ?? []).map((item) => item.calendar_event_id)
    );
    const championships = events.filter(isChampionship);
    const tiers = CALENDAR_TIERS.filter((tier) => tier !== 'championship')
        .map((tier) => ({
            tier,
            events: events.filter(
                (event) => event.tier === tier && !isChampionship(event)
            ),
        }))
        .filter((group) => group.events.length > 0);
    const lastMonth = Math.max(
        BASE_MONTHS,
        ...events.map((event) => Number(event.start_date.slice(5, 7)))
    );
    const months = Array.from({ length: lastMonth }, (_, index) => index + 1);
    const scopes = [
        { key: null, label: t.all, href: ROUTES.season },
        ...SCOPES.map((place) => ({
            key: place,
            label: txt.calendar.places[place],
            href: `${ROUTES.season}?miejsce=${place}`,
        })),
    ];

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
                                        ? 'on-lime'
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
                    <>
                        <section className='flex flex-col gap-3.5'>
                            <h2 className='text-[22px] uppercase'>
                                {t.timeline}
                            </h2>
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
                                                : month >=
                                                        FIRST_OUTDOOR_MONTH &&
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
                                                            href={eventHref(
                                                                event
                                                            )}
                                                            className={`rounded-[5px] px-1.5 py-1 text-xs leading-tight font-bold [overflow-wrap:anywhere] hover:underline ${CHIP_CLASS[eventTone(event)]}`}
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

                        {championships.length > 0 && (
                            <section className='flex flex-col gap-3.5'>
                                <h2 className='text-[22px] uppercase'>
                                    {t.championships}
                                </h2>
                                <ul className='flex flex-wrap gap-5'>
                                    {championships.map((event) => {
                                        const place = eventPlace(event);
                                        return (
                                            <li
                                                key={event.id}
                                                className='flex min-w-0 flex-[1_1_360px] flex-col items-start gap-2.5 rounded-xl bg-accent p-6 text-on-dark'
                                            >
                                                <p className='text-xs tracking-[1px] text-lime uppercase'>
                                                    {[
                                                        place &&
                                                            txt.calendar.places[
                                                                place
                                                            ],
                                                        formatDateRange(
                                                            event.start_date,
                                                            event.end_date
                                                        ),
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </p>
                                                <h3 className='text-[26px] leading-[1.15]'>
                                                    {event.name}
                                                </h3>
                                                <p className='text-[15px] text-on-accent-muted'>
                                                    {[
                                                        event.location,
                                                        event.country,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </p>
                                                <div className='flex flex-wrap gap-2 pt-2'>
                                                    {withBroadcast.has(
                                                        event.id
                                                    ) && (
                                                        <Link
                                                            href={
                                                                ROUTES.broadcasts
                                                            }
                                                            className={buttonClass(
                                                                'lime',
                                                                'sm'
                                                            )}
                                                        >
                                                            {
                                                                txt.broadcasts
                                                                    .title
                                                            }
                                                        </Link>
                                                    )}
                                                    <Link
                                                        href={eventHref(event)}
                                                        className='inline-flex min-h-11 items-center rounded-lg border border-on-dark px-4 text-[13px] font-bold text-on-dark uppercase hover:bg-on-dark hover:text-on-lime hover:no-underline'
                                                    >
                                                        {t.inCalendar}
                                                    </Link>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </section>
                        )}

                        {tiers.map(({ tier, events: tierEvents }) => (
                            <section
                                key={tier}
                                className='flex flex-col gap-3.5'
                            >
                                <h2 className='text-[22px] uppercase'>
                                    {txt.calendar.tiers[tier]}
                                </h2>
                                <ul className='flex flex-col gap-3'>
                                    {tierEvents.map((event) => (
                                        <CalendarEventItem
                                            key={event.id}
                                            event={event}
                                            isPast={isPastEvent(event, today)}
                                            hasBroadcast={withBroadcast.has(
                                                event.id
                                            )}
                                        />
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </>
                )}
            </Page>
        </>
    );
}
