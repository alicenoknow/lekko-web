'use client';

import { useMemo, useState } from 'react';
import { useCalendarEvents } from '@/hooks/useCalendar';
import CalendarEventItem from '@/components/calendar/CalendarEventItem';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { groupEventsByMonth, isPastEvent } from '@/lib/calendar';
import { todayIsoDate } from '@/lib/dateUtils';
import { txt } from '@/nls/texts';

type Tab = 'upcoming' | 'past';

const TABS: { id: Tab; label: string }[] = [
    { id: 'upcoming', label: txt.calendar.upcoming },
    { id: 'past', label: txt.calendar.past },
];

export default function CalendarPage() {
    const [tab, setTab] = useState<Tab>('upcoming');
    const today = useMemo(() => todayIsoDate(), []);
    const { data, isLoading, isError, refetch } = useCalendarEvents();

    const groups = useMemo(() => {
        const events = (data?.data ?? []).filter(
            (e) => isPastEvent(e, today) === (tab === 'past')
        );
        return groupEventsByMonth(events, tab === 'past' ? 'desc' : 'asc');
    }, [data, tab, today]);

    return (
        <>
            <h1 className='common-page-title text-left'>
                {txt.calendar.title}
            </h1>
            <div role='tablist' className='flex gap-2'>
                {TABS.map(({ id, label }) => (
                    <button
                        key={id}
                        role='tab'
                        aria-selected={tab === id}
                        onClick={() => setTab(id)}
                        className={`rounded-lg px-4 py-2 font-semibold uppercase ${tab === id ? 'bg-accent-dark text-primary-light' : 'bg-white text-primary-dark hover:bg-accent-light'}`}
                    >
                        {label}
                    </button>
                ))}
            </div>
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError ? (
                <QueryErrorState
                    message={txt.calendar.error}
                    onRetry={() => void refetch()}
                />
            ) : groups.length === 0 ? (
                <EmptyState
                    message={
                        tab === 'past'
                            ? txt.calendar.emptyPast
                            : txt.calendar.emptyUpcoming
                    }
                />
            ) : (
                groups.map((group) => (
                    <section key={group.key} className='flex flex-col gap-3'>
                        <h2 className='text-left text-xl font-bold'>
                            {group.label}
                        </h2>
                        <ul className='flex flex-col gap-3'>
                            {group.events.map((event) => (
                                <CalendarEventItem
                                    key={event.id}
                                    event={event}
                                />
                            ))}
                        </ul>
                    </section>
                ))
            )}
        </>
    );
}
