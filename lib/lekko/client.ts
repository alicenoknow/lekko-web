import { USE_MOCK_API } from '@/lib/api/mocks';
import { POLAND_RANKINGS_URL } from '@/lib/worldRankings';
import {
    mapPolishRanking,
    mapPolishRankingEvents,
    mapWorldToplistEvents,
    mapVenueMap,
    mapWorldToplist,
} from './mapping';
import { mockVenueMap } from './mocks';
import {
    ToplistSex,
    VenueMap,
    VenueMapCity,
    WorldToplist,
    WorldToplistEvent,
    WorldToplistQuery,
} from './types';

// Read-only client for the lekko API (a separate service). Server-side only:
// `LEKKO_API_URL` is not exposed to the browser.
//
// Failed reads return null. Some callers supply mock data or an explicit
// public origin when LEKKO_API_URL is unset.

const TIMEOUT_MS = 5000;
const REVALIDATE_SECONDS = 3600;

type Params = Record<string, string>;

async function lekkoGetEnvelope(
    path: string,
    params?: Params,
    fallbackOrigin?: string
): Promise<{ data?: unknown; pagination?: unknown } | null> {
    const base = (process.env.LEKKO_API_URL || fallbackOrigin)?.replace(
        /\/+$/,
        ''
    );
    if (!base) return null;
    const query = params ? `?${new URLSearchParams(params)}` : '';
    try {
        const res = await fetch(`${base}/api/v1${path}${query}`, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(TIMEOUT_MS),
            next: { revalidate: REVALIDATE_SECONDS },
        });
        if (!res.ok) return null;
        const body: unknown = await res.json();
        return typeof body === 'object' && body !== null ? body : null;
    } catch {
        return null;
    }
}

async function lekkoGet(
    path: string,
    params?: Params,
    fallbackOrigin?: string
): Promise<unknown> {
    return (await lekkoGetEnvelope(path, params, fallbackOrigin))?.data ?? null;
}

async function load<T>(
    path: string,
    params: Params | undefined,
    map: (raw: unknown) => T | null,
    mock: () => T | null
): Promise<T | null> {
    const raw = await lekkoGet(path, params);
    const mapped = raw === null ? null : map(raw);
    if (mapped !== null) return mapped;
    return USE_MOCK_API ? mock() : null;
}

/** Events with a stored world list matching the selected sex and scope. */
export async function fetchWorldToplistEvents(
    selection?: Pick<WorldToplistQuery, 'sex' | 'list' | 'season'>
): Promise<WorldToplistEvent[] | null> {
    const data = await lekkoGet(
        '/world-toplists/lists',
        undefined,
        POLAND_RANKINGS_URL
    );
    return mapWorldToplistEvents(data, selection);
}

export async function fetchWorldToplist(
    query: WorldToplistQuery
): Promise<WorldToplist | null> {
    const data = await lekkoGet(
        '/world-toplists',
        {
            event: query.event,
            sex: query.sex,
            scope: query.list === 'all-time' ? 'all_time' : 'season',
            ...(query.list === 'season' &&
                query.season !== undefined && { season: String(query.season) }),
        },
        POLAND_RANKINGS_URL
    );
    const toplist = mapWorldToplist(data);
    return query.list !== 'season' ||
        query.season === undefined ||
        toplist?.season === query.season
        ? toplist
        : null;
}

export async function fetchPolishRankingEvents(sex: ToplistSex) {
    const data = await lekkoGet('/events', undefined, POLAND_RANKINGS_URL);
    return mapPolishRankingEvents(data, sex);
}

export async function fetchPolishRanking(
    query: WorldToplistQuery,
    page: number
) {
    const envelope = await lekkoGetEnvelope(
        '/rankings',
        {
            event: query.event,
            sex: query.sex,
            ranking: query.list,
            ...(query.list === 'season' &&
                query.season !== undefined && { season: String(query.season) }),
            page: String(page),
            limit: '10',
        },
        POLAND_RANKINGS_URL
    );
    return mapPolishRanking(envelope);
}

export function fetchVenueMap(): Promise<VenueMap | null> {
    return load('/analysis/venue-map', undefined, mapVenueMap, () =>
        structuredClone(mockVenueMap)
    );
}

/** lekko keys venue statistics by city name. */
export function findVenueCity(
    map: VenueMap | null,
    city: string | null
): VenueMapCity | null {
    const key = city?.trim().toLocaleLowerCase('pl');
    if (!map || !key) return null;
    return (
        map.venues.find((v) => v.city.trim().toLocaleLowerCase('pl') === key) ??
        null
    );
}

/** Statistics block for a venue: the matched city plus the attribution. */
export async function fetchVenueCityStats(
    lekkoCity: string | null
): Promise<{ city: VenueMapCity; attribution: string } | null> {
    if (!lekkoCity) return null;
    const map = await fetchVenueMap();
    const city = findVenueCity(map, lekkoCity);
    return map && city ? { city, attribution: map.attribution } : null;
}
