import ArrowLink from '@/components/ui/ArrowLink';
import Card from '@/components/ui/Card';
import { CalendarEvent } from '@/types/calendar';
import { formatDateRange } from '@/lib/dateUtils';
import { ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';

/** Sidebar card with the next event from the calendar. */
export default function NextEventCard({ event }: { event: CalendarEvent }) {
    return (
        <Card as='section' className='flex flex-col gap-2'>
            <h2 className='font-sans text-base font-bold uppercase'>
                {txt.news.nextEvent}
            </h2>
            <p className='text-lg font-bold'>{event.name}</p>
            <p className='text-sm text-muted-2'>
                {event.location} ·{' '}
                <time dateTime={event.start_date}>
                    {formatDateRange(event.start_date, event.end_date)}
                </time>
            </p>
            <ArrowLink href={ROUTES.calendar}>
                {txt.news.calendarLink}
            </ArrowLink>
        </Card>
    );
}
