import { cache } from 'react';
import {
    fetchPolishRanking,
    fetchPolishRankingEvents,
    fetchWorldToplist,
    fetchWorldToplistEvents,
} from '@/lib/lekko/client';
import {
    DEFAULT_RANKINGS_STATE,
    parseRankingsState,
    rankingEventsInPlace,
    seasonRankingDefaults,
    type RankingPlace,
    type SearchParams,
} from '@/lib/worldRankings';
import { txt } from '@/nls/texts';

const t = txt.worldRankings;

export function rankingsSearchKey(params: SearchParams): string {
    const query = new URLSearchParams();
    for (const key of ['zakres', 'konkurencja', 'plec', 'lista', 'page']) {
        const value = params[key];
        const first = Array.isArray(value) ? value[0] : value;
        if (first) query.set(key, first);
    }
    return query.toString();
}

export const loadRankings = cache(
    async (
        search: string,
        year: number | null = null,
        place: RankingPlace | null = null,
        defaultEvent = DEFAULT_RANKINGS_STATE.event
    ) => {
        const params = Object.fromEntries(new URLSearchParams(search));
        const defaults =
            year === null
                ? DEFAULT_RANKINGS_STATE
                : seasonRankingDefaults(defaultEvent);
        if (year !== null) params.lista = 'sezon';
        const requested = parseRankingsState(params, null, defaults);
        const selection = {
            ...requested,
            ...(year !== null && { season: year }),
        };
        const isPoland = requested.region === 'polska';
        let events = isPoland
            ? await fetchPolishRankingEvents(requested.sex)
            : await fetchWorldToplistEvents(selection);

        if (place && events?.length) {
            if (!isPoland && place === 'stadion') {
                // The world list summaries include the environment but omit the
                // discipline category that distinguishes the track from the road.
                const catalog = await fetchPolishRankingEvents(requested.sex);
                const outdoorIds = new Set(
                    catalog
                        ? rankingEventsInPlace(catalog, place).map(
                              ({ id }) => id
                          )
                        : []
                );
                events = catalog
                    ? events.filter(({ id }) => outdoorIds.has(id))
                    : null;
            } else {
                events = rankingEventsInPlace(events, place);
            }
        }

        const state = parseRankingsState(params, events, defaults);
        const query = { ...selection, event: state.event };
        const event = events?.find(({ id }) => id === state.event);
        const [world, polish] = await Promise.all([
            event && !isPoland ? fetchWorldToplist(query) : null,
            event && isPoland
                ? fetchPolishRanking(query, state.page ?? 1)
                : null,
        ]);

        const period =
            state.list === 'season'
                ? [
                      isPoland ? t.polandHeadingSeason : t.headingSeason,
                      year ?? world?.season,
                  ]
                      .filter(Boolean)
                      .join(' ')
                : isPoland
                  ? t.polandHeadingAllTime
                  : t.headingAllTime;
        const eventName = world?.event.name ?? event?.name;
        const heading = eventName
            ? `${eventName} ${t.sexGenitive[state.sex]} – ${period}`
            : isPoland
              ? t.tabs.poland
              : t.tabs.world;

        return { events, state, world, polish, heading };
    }
);
