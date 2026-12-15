import { USE_MOCK_API } from '@/lib/api/mocks';
import { mapToplistEvents, mapVenueMap, mapWorldToplist } from './mapping';
import { mockToplistEvents, mockVenueMap, mockWorldToplist } from './mocks';
import {
    VenueMap,
    VenueMapCity,
    WorldToplist,
    WorldToplistEvent,
    WorldToplistQuery,
} from './types';

// Read-only client for the lekko API (a separate service). Server-side only:
// `LEKKO_API_URL` is not exposed to the browser.
//
// Every call fails soft. When `LEKKO_API_URL` is unset or the request fails,
// the mock is returned if mocks are on, otherwise `null`, and the caller
// renders the page without that block.

const TIMEOUT_MS = 5000;
const REVALIDATE_SECONDS = 3600;

type Params = Record<string, string>;

/** The `data` of a `{ data, meta }` response, or null on any failure. */
async function lekkoGet(path: string, params?: Params): Promise<unknown> {
    const base = process.env.LEKKO_API_URL?.replace(/\/+$/, '');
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
        return (body as { data?: unknown } | null)?.data ?? null;
    } catch {
        return null;
    }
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

/** Events that have world toplists (planned endpoint). */
export function fetchWorldToplistEvents(): Promise<WorldToplistEvent[] | null> {
    return load('/world-toplists/events', undefined, mapToplistEvents, () =>
        mockToplistEvents.map((event) => ({ ...event }))
    );
}

/** One world top 10 (planned endpoint). */
export function fetchWorldToplist(
    query: WorldToplistQuery
): Promise<WorldToplist | null> {
    return load('/world-toplists', { ...query }, mapWorldToplist, () =>
        mockWorldToplist(query)
    );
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
