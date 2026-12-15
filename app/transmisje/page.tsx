import type { Metadata } from 'next';
import { connection } from 'next/server';
import BroadcastDaySection from '@/components/broadcasts/BroadcastDaySection';
import { EmptyState } from '@/components/EmptyState';
import { fetchBroadcasts } from '@/lib/api/broadcasts';
import {
    addDays,
    broadcastWindow,
    groupBroadcastsByDay,
} from '@/lib/broadcasts';
import { todayIsoDate } from '@/lib/dateUtils';
import { absoluteUrl, pageTitle } from '@/lib/site';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: pageTitle(txt.broadcasts.title),
    description: txt.broadcasts.description,
    alternates: { canonical: absoluteUrl('/transmisje') },
};

export default async function BroadcastsPage() {
    // The list depends on today's date: render per request, not at build.
    await connection();
    const today = todayIsoDate();
    const days = await fetchBroadcasts(broadcastWindow(today)).then(
        (res) => groupBroadcastsByDay(res.data),
        () => null
    );
    const labels: Record<string, string> = {
        [today]: txt.broadcasts.today,
        [addDays(today, 1)]: txt.broadcasts.tomorrow,
    };

    return (
        <>
            <header className='flex flex-col gap-2 text-left'>
                <h1 className='common-page-title'>{txt.broadcasts.title}</h1>
                <p className='text-grey'>{txt.broadcasts.lead}</p>
            </header>
            {!days ? (
                <EmptyState message={txt.broadcasts.error} />
            ) : days.length === 0 ? (
                <EmptyState message={txt.broadcasts.empty} />
            ) : (
                days.map((day) => (
                    <BroadcastDaySection
                        key={day.date}
                        day={day}
                        label={labels[day.date]}
                    />
                ))
            )}
        </>
    );
}
