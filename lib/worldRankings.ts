import { ToplistKind, ToplistSex, WorldToplistEvent } from '@/lib/lekko/types';

// URL state of /rankingi. Every list has its own address:
//   /rankingi?konkurencja=200m&plec=M&lista=sezon
// Params equal to the defaults are left out, so the default list is /rankingi.

export const RANKINGS_PATH = '/rankingi';
export const POLAND_RANKINGS_URL = 'https://lekko.space';

export interface RankingsState {
    event: string;
    sex: ToplistSex;
    list: ToplistKind;
}

export const DEFAULT_RANKINGS_STATE: RankingsState = {
    event: '100m',
    sex: 'F',
    list: 'all-time',
};

const SEX_PARAM: Record<ToplistSex, string> = { F: 'K', M: 'M' };
const LIST_PARAM: Record<ToplistKind, string> = {
    'all-time': 'wszech-czasow',
    season: 'sezon',
};

export type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
    return Array.isArray(value) ? value[0] : value;
}

function keyOf<K extends string>(
    map: Record<K, string>,
    value: string | undefined
): K | undefined {
    const wanted = value?.toLowerCase();
    return (Object.keys(map) as K[]).find(
        (key) => map[key].toLowerCase() === wanted
    );
}

/**
 * Reads the state from search params. Unknown values fall back to the
 * defaults; when the list of events is known, so does an unknown event.
 */
export function parseRankingsState(
    params: SearchParams,
    events: readonly WorldToplistEvent[] | null = null
): RankingsState {
    const requested = first(params.konkurencja)?.trim();
    const fallback =
        !events?.length ||
        events.some((e) => e.id === DEFAULT_RANKINGS_STATE.event)
            ? DEFAULT_RANKINGS_STATE.event
            : events[0]!.id;
    const event =
        requested && (!events?.length || events.some((e) => e.id === requested))
            ? requested
            : fallback;
    return {
        event,
        sex: keyOf(SEX_PARAM, first(params.plec)) ?? DEFAULT_RANKINGS_STATE.sex,
        list:
            keyOf(LIST_PARAM, first(params.lista)) ??
            DEFAULT_RANKINGS_STATE.list,
    };
}

/** Address of a list; the single source of links and canonical URLs. */
export function rankingsHref(state: RankingsState): string {
    const query = new URLSearchParams();
    if (state.event !== DEFAULT_RANKINGS_STATE.event)
        query.set('konkurencja', state.event);
    if (state.sex !== DEFAULT_RANKINGS_STATE.sex)
        query.set('plec', SEX_PARAM[state.sex]);
    if (state.list !== DEFAULT_RANKINGS_STATE.list)
        query.set('lista', LIST_PARAM[state.list]);
    const search = query.toString();
    return search ? `${RANKINGS_PATH}?${search}` : RANKINGS_PATH;
}
