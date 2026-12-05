'use client';

import { Suspense, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useCalendarEvents } from '@/hooks/useCalendar';
import CalendarGrid from '@/components/calendar/CalendarGrid';
import CalendarEventItem from '@/components/calendar/CalendarEventItem';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import {
    buildMonthGrid,
    eventsInMonth,
    isMonthKey,
    isPastEvent,
    monthLabel,
    shiftMonth,
} from '@/lib/calendar';
import { todayIsoDate } from '@/lib/dateUtils';
import { txt } from '@/nls/texts';

const navButtonClass =
    'flex size-10 items-center justify-center rounded-lg bg-white text-primary-dark hover:bg-accent-light';

function CalendarContent() {
    const router = useRouter();
    const today = useMemo(() => todayIsoDate(), []);
    const currentMonth = today.slice(0, 7);
    const param = useSearchParams().get('month');
    const month = isMonthKey(param) ? param : currentMonth;

    // Fetch everything visible in the grid, including padding days.
    const weeks = useMemo(() => buildMonthGrid(month), [month]);
    const from = weeks[0]![0]!.date;
    const to = weeks[weeks.length - 1]![6]!.date;
    const { data, isLoading, isError, refetch } = useCalendarEvents({
        from,
        to,
    });
    const events = useMemo(() => data?.data ?? [], [data]);
    const monthEvents = useMemo(
        () => eventsInMonth(events, month),
        [events, month]
    );

    const goTo = useCallback(
        (key: string) =>
            router.push(
                key === currentMonth ? '/calendar' : `/calendar?month=${key}`,
                { scroll: false }
            ),
        [router, currentMonth]
    );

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
                <div className='flex items-center gap-2'>
                    <button
                        onClick={() => goTo(shiftMonth(month, -1))}
                        aria-label={txt.calendar.prevMonth}
                        title={txt.calendar.prevMonth}
                        className={navButtonClass}
                    >
                        <FaChevronLeft aria-hidden />
                    </button>
                    <button
                        onClick={() => goTo(currentMonth)}
                        disabled={month === currentMonth}
                        className='h-10 rounded-lg bg-white px-4 font-semibold uppercase hover:bg-accent-light disabled:opacity-50 disabled:hover:bg-white'
                    >
                        {txt.calendar.today}
                    </button>
                    <button
                        onClick={() => goTo(shiftMonth(month, 1))}
                        aria-label={txt.calendar.nextMonth}
                        title={txt.calendar.nextMonth}
                        className={navButtonClass}
                    >
                        <FaChevronRight aria-hidden />
                    </button>
                </div>
            </div>

            {isError ? (
                <QueryErrorState
                    message={txt.calendar.error}
                    onRetry={() => void refetch()}
                />
            ) : (
                <>
                    <div
                        className={`transition-opacity ${isLoading ? 'opacity-50' : ''}`}
                    >
                        <CalendarGrid
                            month={month}
                            events={events}
                            today={today}
                        />
                    </div>
                    <section className='flex flex-col gap-3'>
                        <h2 className='text-left text-xl font-bold'>
                            {txt.calendar.eventsInMonth}
                        </h2>
                        {isLoading ? (
                            <LoadingState className='flex justify-center py-8' />
                        ) : monthEvents.length === 0 ? (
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
            )}
        </>
    );
}

export default function CalendarPage() {
    return (
        <Suspense
            fallback={<LoadingState className='flex justify-center py-8' />}
        >
            <CalendarContent />
        </Suspense>
    );
}
