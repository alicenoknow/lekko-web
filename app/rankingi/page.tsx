import type { Metadata } from 'next';
import { cache } from 'react';
import RankingsNav from '@/components/rankings/RankingsNav';
import ToplistTable from '@/components/rankings/ToplistTable';
import { EmptyState } from '@/components/EmptyState';
import { fetchWorldToplist, fetchWorldToplistEvents } from '@/lib/lekko/client';
import { absoluteUrl, pageTitle } from '@/lib/site';
import {
    parseRankingsState,
    rankingsHref,
    SearchParams,
} from '@/lib/worldRankings';
import { txt } from '@/nls/texts';

const t = txt.worldRankings;

type Props = { searchParams: Promise<SearchParams> };

// Shared by generateMetadata and the page within one request.
const loadRankings = cache(async (search: string) => {
    const params = Object.fromEntries(new URLSearchParams(search));
    const events = await fetchWorldToplistEvents();
    const state = parseRankingsState(params, events);
    const toplist = events ? await fetchWorldToplist(state) : null;
    const eventName =
        toplist?.event.name ??
        events?.find((e) => e.id === state.event)?.name ??
        null;
    const heading = eventName
        ? `${eventName} ${t.sexGenitive[state.sex]} – ${
              state.list === 'season'
                  ? [t.headingSeason, toplist?.season].filter(Boolean).join(' ')
                  : t.headingAllTime
          }`
        : t.title;
    return { events, state, toplist, heading };
});

/** Stable cache key: the recognised params only, first value of each. */
function searchKey(params: SearchParams): string {
    const query = new URLSearchParams();
    for (const key of ['konkurencja', 'plec', 'lista']) {
        const value = params[key];
        const first = Array.isArray(value) ? value[0] : value;
        if (first) query.set(key, first);
    }
    return query.toString();
}

export async function generateMetadata({
    searchParams,
}: Props): Promise<Metadata> {
    const { state, heading, events } = await loadRankings(
        searchKey(await searchParams)
    );
    return {
        title: pageTitle(
            heading === t.title ? t.title : `${heading} – ${t.title}`
        ),
        description: t.description,
        // Unknown params normalise to the list they fall back to.
        alternates: {
            canonical: absoluteUrl(events ? rankingsHref(state) : '/rankingi'),
        },
    };
}

export default async function WorldRankingsPage({ searchParams }: Props) {
    const { events, state, toplist, heading } = await loadRankings(
        searchKey(await searchParams)
    );

    return (
        <>
            <h1 className='common-page-title text-left'>{t.title}</h1>
            {!events ? (
                <EmptyState message={t.unavailable} />
            ) : (
                <>
                    <RankingsNav state={state} events={events} />
                    <h2 className='text-left text-xl font-bold'>{heading}</h2>
                    {!toplist ? (
                        <EmptyState message={t.unavailable} />
                    ) : toplist.rows.length === 0 ? (
                        <EmptyState message={t.empty} />
                    ) : (
                        <ToplistTable toplist={toplist} />
                    )}
                </>
            )}
        </>
    );
}
