import type { Metadata } from 'next';
import CalendarEventItem from '@/components/calendar/CalendarEventItem';
import CalendarGrid from '@/components/calendar/CalendarGrid';
import CalendarMonthNav from '@/components/calendar/CalendarMonthNav';
import { EmptyState } from '@/components/EmptyState';
import { getCalendarEvents } from '@/lib/api/server';
import {
    buildMonthGrid,
    eventsInMonth,
    isMonthKey,
    isPastEvent,
    monthLabel,
} from '@/lib/calendar';
import { todayIsoDate } from '@/lib/dateUtils';
import { ROUTES } from '@/lib/routes';
import { pageTitle, SITE_NAME } from '@/lib/seo';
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

export default async function CalendarPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const today = todayIsoDate();
    const currentMonth = today.slice(0, 7);
    const param = (await searchParams).month;
    const month =
        typeof param === 'string' && isMonthKey(param) ? param : currentMonth;

    // Fetch everything visible in the grid, including padding days.
    const weeks = buildMonthGrid(month);
    const from = weeks[0]![0]!.date;
    const to = weeks[weeks.length - 1]![6]!.date;
    const { data: events } = await getCalendarEvents(from, to);
    const monthEvents = eventsInMonth(events, month);

    const [name, year] = monthLabel(month).split(' ');

    return (
        <>
            <div className='flex flex-wrap items-end justify-between gap-4'>
                <h1 className='flex items-baseline gap-3 text-left'>
                    <span className='text-4xl font-bold uppercase md:text-6xl'>
                        {name}
                    </span>
                    <span className='text-2xl text-grey md:text-4xl'>
                        {year}
                    </span>
                </h1>
                <CalendarMonthNav month={month} currentMonth={currentMonth} />
            </div>

            <CalendarGrid month={month} events={events} today={today} />
            <section className='flex flex-col gap-3'>
                <h2 className='text-left text-xl font-bold'>
                    {txt.calendar.eventsInMonth}
                </h2>
                {monthEvents.length === 0 ? (
                    <EmptyState message={txt.calendar.emptyMonth} />
                ) : (
                    <ul className='flex flex-col gap-3'>
                        {monthEvents.map((event) => (
                            <CalendarEventItem
                                key={event.id}
                                event={event}
                                isPast={isPastEvent(event, today)}
                            />
                        ))}
                    </ul>
                )}
            </section>
        </>
    );
}
