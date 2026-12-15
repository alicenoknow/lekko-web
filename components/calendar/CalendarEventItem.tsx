import Link from 'next/link';
import { memo } from 'react';
import Badge from '@/components/ui/Badge';
import { buttonClass } from '@/components/ui/Button';
import DateTile from '@/components/ui/DateTile';
import { CalendarEvent } from '@/types/calendar';
import { eventPlace } from '@/lib/calendar';
import { dayOfMonth, formatDateRange, shortMonth } from '@/lib/dateUtils';
import { calendarEventAnchor, ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';
import { eventClassLabel, eventTone, isChampionship } from './tierStyles';

interface Props {
    event: CalendarEvent;
    isPast?: boolean;
    /** Adds a link to the broadcasts page. */
    hasBroadcast?: boolean;
}

function CalendarEventItem({ event, isPast = false, hasBroadcast }: Props) {
    const championship = isChampionship(event);
    const tone = eventTone(event);
    const place = eventPlace(event);
    const lastDay =
        event.end_date && event.end_date !== event.start_date
            ? event.end_date
            : null;
    const outline = buttonClass('outline', 'sm');

    return (
        <li
            id={calendarEventAnchor(event.id)}
            className={`flex scroll-mt-6 flex-wrap items-center gap-4 rounded-xl bg-surface p-4 target:shadow-[0_0_0_2px_var(--color-link)] ${championship ? 'border-2 border-link' : 'border border-line'} ${isPast ? 'opacity-70' : ''}`}
        >
            <time dateTime={event.start_date} className='flex-none'>
                <span className='sr-only'>
                    {formatDateRange(event.start_date, event.end_date)}
                </span>
                <span aria-hidden>
                    <DateTile
                        month={shortMonth(event.start_date)}
                        day={
                            lastDay &&
                            lastDay.slice(0, 7) === event.start_date.slice(0, 7)
                                ? `${dayOfMonth(event.start_date)}–${dayOfMonth(lastDay)}`
                                : dayOfMonth(event.start_date)
                        }
                        accent={championship}
                    />
                </span>
            </time>
            <div className='flex min-w-0 flex-[999_1_240px] flex-col gap-1'>
                <div className='flex flex-wrap items-center gap-2'>
                    {tone === 'plain' ? (
                        <span className='rounded-md border border-line-2 px-2 py-0.5 text-xs font-bold uppercase'>
                            {eventClassLabel(event)}
                        </span>
                    ) : (
                        <Badge tone={tone}>{eventClassLabel(event)}</Badge>
                    )}
                    {place && (
                        <span className='text-[13px] text-muted-2'>
                            {txt.calendar.places[place]}
                        </span>
                    )}
                </div>
                <h3 className='text-[19px] leading-snug'>{event.name}</h3>
                <p className='text-sm text-muted-2'>
                    {[event.location, event.country]
                        .filter(Boolean)
                        .join(' · ')}
                    {lastDay &&
                        ` · ${formatDateRange(event.start_date, lastDay)}`}
                </p>
                {event.medal_note && (
                    <p className='text-sm text-muted-2'>{event.medal_note}</p>
                )}
            </div>
            {(hasBroadcast || event.details_url || event.results_url) && (
                <div className='flex flex-wrap gap-2'>
                    {hasBroadcast && (
                        <Link href={ROUTES.broadcasts} className={outline}>
                            {txt.calendar.broadcast}
                        </Link>
                    )}
                    {event.details_url && (
                        <a
                            href={event.details_url}
                            target='_blank'
                            rel='noopener noreferrer'
                            className={outline}
                        >
                            {txt.calendar.details}
                        </a>
                    )}
                    {event.results_url && (
                        <a
                            href={event.results_url}
                            target='_blank'
                            rel='noopener noreferrer'
                            className={outline}
                        >
                            {txt.calendar.results}
                        </a>
                    )}
                </div>
            )}
        </li>
    );
}

export default memo(CalendarEventItem);
