import type { Metadata } from 'next';
import { connection } from 'next/server';
import BroadcastDaySection from '@/components/broadcasts/BroadcastDaySection';
import { EmptyState } from '@/components/EmptyState';
import FilterPills from '@/components/ui/FilterPills';
import { Page, PageHeader } from '@/components/ui/Page';
import { fetchBroadcasts } from '@/lib/api/broadcasts';
import {
    BROADCAST_RANGES,
    broadcastRangeBounds,
    DEFAULT_BROADCAST_RANGE,
    parseBroadcastRange,
} from '@/lib/broadcastRanges';
import {
    addDays,
    formatDayHeading,
    formatTime,
    groupBroadcastsByDay,
    warsawDate,
} from '@/lib/broadcasts';
import { todayIsoDate } from '@/lib/dateUtils';
import { ROUTES } from '@/lib/routes';
import { absoluteUrl, pageTitle } from '@/lib/seo';
import { txt } from '@/nls/texts';

const t = txt.broadcasts;

export const metadata: Metadata = {
    title: pageTitle(t.title),
    description: t.description,
    alternates: { canonical: absoluteUrl(ROUTES.broadcasts) },
};

export default async function BroadcastsPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    // The list depends on today's date: render per request, not at build.
    await connection();
    const range = parseBroadcastRange((await searchParams).zakres);
    const today = todayIsoDate();
    const days = await fetchBroadcasts(broadcastRangeBounds(range, today)).then(
        (res) => groupBroadcastsByDay(res.data),
        () => null
    );
    const labels: Record<string, string> = {
        [today]: t.today,
        [addDays(today, 1)]: t.tomorrow,
    };
    const now = Date.now();
    const next = days
        ?.flatMap((day) => day.broadcasts)
        .find((item) => Date.parse(item.ends_at ?? item.starts_at) >= now);

    return (
        <Page width='medium'>
            <PageHeader title={t.heading} lead={t.lead}>
                <FilterPills
                    label={t.rangeLabel}
                    className='pt-1.5'
                    options={BROADCAST_RANGES.map((option) => ({
                        href:
                            option === DEFAULT_BROADCAST_RANGE
                                ? ROUTES.broadcasts
                                : `${ROUTES.broadcasts}?zakres=${option}`,
                        label: t.ranges[option],
                        active: option === range,
                    }))}
                />
            </PageHeader>

            {next && (
                <section className='on-dark flex flex-wrap items-center gap-5 rounded-xl p-6'>
                    <div className='flex min-w-0 flex-[999_1_320px] flex-col gap-1.5'>
                        <p className='text-xs tracking-[1px] text-lime uppercase'>
                            {t.next}
                        </p>
                        <h2 className='text-[28px] leading-[1.15]'>
                            {next.event.name}, {next.event.location}
                        </h2>
                        <p className='text-[15px] text-on-dark-muted first-letter:uppercase'>
                            {formatDayHeading(warsawDate(next.starts_at))}
                            {next.note && ` · ${next.note}`}
                        </p>
                    </div>
                    <div className='flex flex-none flex-wrap items-center gap-5'>
                        <time
                            dateTime={next.starts_at}
                            className='text-[44px] leading-none font-bold text-lime tabular-nums'
                        >
                            {formatTime(next.starts_at)}
                        </time>
                        <span className='rounded-lg bg-ground px-3.5 py-2 font-bold text-fg'>
                            {next.channel}
                        </span>
                    </div>
                </section>
            )}

            {!days ? (
                <EmptyState message={t.error} />
            ) : days.length === 0 ? (
                <EmptyState message={t.empty} />
            ) : (
                days.map((day) => (
                    <BroadcastDaySection
                        key={day.date}
                        day={day}
                        label={labels[day.date]}
                    />
                ))
            )}
        </Page>
    );
}
