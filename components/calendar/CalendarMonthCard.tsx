import Link from 'next/link';
import Chevron from '@/components/ui/Chevron';
import { CalendarEvent, CALENDAR_TIERS } from '@/types/calendar';
import {
    buildMonthGrid,
    eventsOnDay,
    monthLabel,
    shiftMonth,
} from '@/lib/calendar';
import { txt } from '@/nls/texts';
import { CHIP_CLASS, eventTone, TIER_TONE } from './tierStyles';

const MAX_CHIPS = 3;

const NAV_BUTTON =
    'flex size-11 items-center justify-center rounded-lg border border-on-dark/40 text-on-dark hover:bg-on-dark hover:text-on-lime hover:no-underline';

interface Props {
    /** Displayed month, YYYY-MM. */
    month: string;
    events: readonly CalendarEvent[];
    today: string;
    /** URL of the calendar for a given month. */
    monthHref: (month: string) => string;
    /** URL (usually an anchor) of an event in the list. */
    eventHref: (event: CalendarEvent) => string;
    headingLevel?: 'h2' | 'h3';
}

/**
 * Month grid in a card with a dark bar for the month switcher and legend.
 * Everything is a plain link, so it works without JavaScript; on narrow
 * screens the grid scrolls sideways inside the card.
 */
export default function CalendarMonthCard({
    month,
    events,
    today,
    monthHref,
    eventHref,
    headingLevel: Heading = 'h2',
}: Props) {
    const weeks = buildMonthGrid(month);

    return (
        <section
            aria-label={monthLabel(month)}
            className='overflow-hidden rounded-xl border border-line bg-surface'
        >
            <div className='on-dark flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5'>
                <nav
                    aria-label={txt.calendar.monthNav}
                    className='flex items-center gap-2.5'
                >
                    {/* nofollow keeps crawlers out of the endless run of months. */}
                    <Link
                        href={monthHref(shiftMonth(month, -1))}
                        scroll={false}
                        rel='nofollow'
                        aria-label={txt.calendar.prevMonth}
                        className={NAV_BUTTON}
                    >
                        <Chevron direction='left' />
                    </Link>
                    <Heading className='min-w-[150px] text-center text-xl tracking-[1px] uppercase'>
                        {monthLabel(month)}
                    </Heading>
                    <Link
                        href={monthHref(shiftMonth(month, 1))}
                        scroll={false}
                        rel='nofollow'
                        aria-label={txt.calendar.nextMonth}
                        className={NAV_BUTTON}
                    >
                        <Chevron direction='right' />
                    </Link>
                </nav>
                <ul
                    aria-label={txt.calendar.legend}
                    className='flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs'
                >
                    {CALENDAR_TIERS.map((tier) => (
                        <li key={tier} className='flex items-center gap-1.5'>
                            <span
                                aria-hidden
                                className={`size-3 rounded-[3px] ${tier === 'championship' ? 'bg-violet' : CHIP_CLASS[TIER_TONE[tier]]}`}
                            />
                            {txt.calendar.tiers[tier]}
                        </li>
                    ))}
                </ul>
            </div>

            <div className='overflow-x-auto' tabIndex={0}>
                <div
                    role='table'
                    aria-label={monthLabel(month)}
                    className='min-w-[680px]'
                >
                    <div
                        role='row'
                        className='on-lime grid grid-cols-7 text-center text-xs font-bold uppercase'
                    >
                        {txt.calendar.weekdays.map((label, index) => (
                            <div
                                key={label}
                                role='columnheader'
                                aria-label={txt.calendar.weekdaysLong[index]}
                                className='py-[7px]'
                            >
                                {label}
                            </div>
                        ))}
                    </div>
                    <div className='flex flex-col gap-px bg-chip'>
                        {weeks.map((week) => (
                            <div
                                key={week[0]!.date}
                                role='row'
                                className='grid grid-cols-7 gap-px'
                            >
                                {week.map((day, weekday) => {
                                    if (!day.inMonth)
                                        return (
                                            <div
                                                key={day.date}
                                                role='cell'
                                                className='min-h-[88px] bg-ground'
                                            />
                                        );
                                    const dayEvents = eventsOnDay(
                                        events,
                                        day.date
                                    );
                                    const isToday = day.date === today;
                                    const background = isToday
                                        ? 'bg-tint shadow-[inset_0_0_0_2px_var(--color-link)]'
                                        : weekday >= 5
                                          ? 'bg-surface-2'
                                          : 'bg-surface';
                                    return (
                                        <div
                                            key={day.date}
                                            role='cell'
                                            className={`flex min-h-[88px] flex-col gap-[5px] p-[7px] ${background}`}
                                        >
                                            <span
                                                className={`text-sm font-bold ${isToday ? 'text-link' : ''}`}
                                            >
                                                <time dateTime={day.date}>
                                                    {day.day}
                                                </time>
                                                {isToday && (
                                                    <span className='ml-1 text-xs font-normal'>
                                                        {
                                                            txt.calendar
                                                                .todayLabel
                                                        }
                                                    </span>
                                                )}
                                            </span>
                                            {dayEvents
                                                .slice(0, MAX_CHIPS)
                                                .map((event) => (
                                                    <Link
                                                        key={event.id}
                                                        href={eventHref(event)}
                                                        className={`rounded-[5px] px-1.5 py-1 text-xs leading-tight font-bold [overflow-wrap:anywhere] hover:underline pointer-coarse:flex pointer-coarse:min-h-11 pointer-coarse:items-center ${CHIP_CLASS[eventTone(event)]}`}
                                                    >
                                                        {event.name}
                                                    </Link>
                                                ))}
                                            {dayEvents.length > MAX_CHIPS && (
                                                <span className='text-xs text-muted-2'>
                                                    {txt.calendar.more.replace(
                                                        '{count}',
                                                        String(
                                                            dayEvents.length -
                                                                MAX_CHIPS
                                                        )
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
