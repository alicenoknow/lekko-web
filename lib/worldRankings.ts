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
    region?: 'polska' | undefined;
    page?: number;
}

export type RankingPlace = 'hala' | 'stadion';

export const DEFAULT_RANKINGS_STATE: RankingsState = {
    event: '100m',
    sex: 'F',
    list: 'all-time',
};

export function seasonRankingDefaults(event: string): RankingsState {
    return {
        ...DEFAULT_RANKINGS_STATE,
        event,
        list: 'season',
        region: 'polska',
    };
}

export function rankingEventsInPlace(
    events: readonly WorldToplistEvent[],
    place: RankingPlace
): WorldToplistEvent[] {
    return events.filter(({ environment, category }) =>
        place === 'hala'
            ? environment === 'INDOOR'
            : environment === 'OUTDOOR' &&
              category !== 'ROAD' &&
              category !== 'WALK'
    );
}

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
    events: readonly WorldToplistEvent[] | null = null,
    defaults: RankingsState = DEFAULT_RANKINGS_STATE
): RankingsState {
    const requested = first(params.konkurencja)?.trim();
    const fallback =
        !events?.length || events.some((e) => e.id === defaults.event)
            ? defaults.event
            : events[0]!.id;
    const event =
        requested && (!events?.length || events.some((e) => e.id === requested))
            ? requested
            : fallback;
    const requestedRegion = first(params.zakres)?.toLowerCase();
    const isPoland =
        requestedRegion === 'polska' ||
        (requestedRegion !== 'swiat' && defaults.region === 'polska');
    const page = Number(first(params.page));
    return {
        event,
        ...(isPoland && { region: 'polska' }),
        ...(isPoland && Number.isSafeInteger(page) && page > 1 && { page }),
        sex: keyOf(SEX_PARAM, first(params.plec)) ?? defaults.sex,
        list: keyOf(LIST_PARAM, first(params.lista)) ?? defaults.list,
    };
}

/** Address of a list; the single source of links and canonical URLs. */
export function rankingsParams(
    state: RankingsState,
    defaults: RankingsState = DEFAULT_RANKINGS_STATE
): URLSearchParams {
    const query = new URLSearchParams();
    if (state.region !== defaults.region)
        query.set('zakres', state.region ?? 'swiat');
    if (state.event !== defaults.event) query.set('konkurencja', state.event);
    if (state.sex !== defaults.sex) query.set('plec', SEX_PARAM[state.sex]);
    if (state.list !== defaults.list)
        query.set('lista', LIST_PARAM[state.list]);
    if (state.region === 'polska' && state.page && state.page > 1)
        query.set('page', String(state.page));
    return query;
}

export function rankingsHref(state: RankingsState): string {
    const search = rankingsParams(state).toString();
    return search ? `${RANKINGS_PATH}?${search}` : RANKINGS_PATH;
}
