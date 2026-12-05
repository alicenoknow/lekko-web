import { memo } from 'react';
import Flag from 'react-world-flags';
import { CalendarEvent } from '@/types/calendar';
import { formatDateRange } from '@/lib/dateUtils';
import { txt } from '@/nls/texts';
import CategoryBadge from './CategoryBadge';

const linkClass =
    'rounded-lg border border-accent-dark px-3 py-1 text-sm font-semibold text-accent-dark uppercase hover:bg-accent-dark hover:text-primary-light';

function CalendarEventItem({
    event,
    isPast = false,
}: {
    event: CalendarEvent;
    isPast?: boolean;
}) {
    return (
        <li
            id={`event-${event.id}`}
            className={`flex scroll-mt-24 flex-col gap-3 rounded-xl border border-light-gray bg-white p-4 text-left shadow-sm md:flex-row md:items-center md:justify-between ${isPast ? 'opacity-60' : ''}`}
        >
            <div className='flex flex-col gap-1'>
                <div className='flex flex-wrap items-center gap-2'>
                    <time
                        dateTime={event.start_date}
                        className='text-sm text-grey'
                    >
                        {formatDateRange(event.start_date, event.end_date)}
                    </time>
                    <CategoryBadge category={event.category} />
                </div>
                <h3 className='text-lg font-bold'>{event.name}</h3>
                <p className='flex items-center gap-2 text-sm text-grey'>
                    {event.country && (
                        <Flag code={event.country} className='h-3 w-auto' />
                    )}
                    {event.location}
                </p>
            </div>
            {(event.details_url || event.results_url) && (
                <div className='flex shrink-0 gap-2'>
                    {event.details_url && (
                        <a
                            href={event.details_url}
                            target='_blank'
                            rel='noopener noreferrer'
                            className={linkClass}
                        >
                            {txt.calendar.details}
                        </a>
                    )}
                    {event.results_url && (
                        <a
                            href={event.results_url}
                            target='_blank'
                            rel='noopener noreferrer'
                            className={linkClass}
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
