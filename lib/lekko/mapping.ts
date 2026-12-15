import {
    VenueMap,
    VenueMapCity,
    WorldToplist,
    WorldToplistEvent,
    WorldToplistRow,
} from './types';

// The only place that knows the lekko API wire format. Its JSON casing is not
// confirmed yet, so `field` accepts both; to pin one casing, change `field`.

type Raw = Record<string, unknown>;

const toSnake = (key: string) =>
    key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const toCamel = (key: string) =>
    key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());

function field(raw: Raw, key: string): unknown {
    return raw[key] ?? raw[toCamel(key)] ?? raw[toSnake(key)];
}

function isRaw(value: unknown): value is Raw {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(value: unknown): string | null {
    if (typeof value === 'string') return value;
    return typeof value === 'number' ? String(value) : null;
}

function num(value: unknown): number | null {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function list<T>(value: unknown, map: (raw: unknown) => T | null): T[] {
    if (!Array.isArray(value)) return [];
    return value.map(map).filter((item): item is T => item !== null);
}

export function mapToplistEvent(raw: unknown): WorldToplistEvent | null {
    if (!isRaw(raw)) return null;
    const id = str(field(raw, 'id'));
    const name = str(field(raw, 'name'));
    return id && name ? { id, name } : null;
}

export function mapToplistEvents(raw: unknown): WorldToplistEvent[] | null {
    return Array.isArray(raw) ? list(raw, mapToplistEvent) : null;
}

function mapToplistRow(raw: unknown): WorldToplistRow | null {
    if (!isRaw(raw)) return null;
    const place = num(field(raw, 'place'));
    const mark = str(field(raw, 'mark'));
    const name = str(field(raw, 'name'));
    if (place === null || !mark || !name) return null;
    return {
        place,
        mark,
        wind: str(field(raw, 'wind')),
        name,
        country: str(field(raw, 'country')) ?? '',
        venue: str(field(raw, 'venue')),
        date: str(field(raw, 'date')),
    };
}

/** Null when the payload is not a usable toplist. */
export function mapWorldToplist(raw: unknown): WorldToplist | null {
    if (!isRaw(raw)) return null;
    const event = mapToplistEvent(field(raw, 'event'));
    const sex = field(raw, 'sex');
    const kind = field(raw, 'list');
    const sourceUrl = str(field(raw, 'sourceUrl'));
    const fetchedAt = str(field(raw, 'fetchedAt'));
    if (
        !event ||
        (sex !== 'M' && sex !== 'F') ||
        (kind !== 'all-time' && kind !== 'season') ||
        !sourceUrl ||
        !fetchedAt
    )
        return null;
    return {
        event,
        sex,
        list: kind,
        season: num(field(raw, 'season')),
        sourceUrl,
        fetchedAt,
        rows: list(field(raw, 'rows'), mapToplistRow).sort(
            (a, b) => a.place - b.place
        ),
    };
}

function mapVenueMapCity(raw: unknown): VenueMapCity | null {
    if (!isRaw(raw)) return null;
    const city = str(field(raw, 'city'));
    if (!city) return null;
    return {
        city,
        lon: num(field(raw, 'lon')) ?? 0,
        lat: num(field(raw, 'lat')) ?? 0,
        sprint_effect_pct: num(field(raw, 'sprint_effect_pct')),
        seasons: list(field(raw, 'seasons'), (item) => {
            if (!isRaw(item)) return null;
            const season = num(field(item, 'season'));
            if (season === null) return null;
            return {
                season,
                meetings: num(field(item, 'meetings')) ?? 0,
                results: num(field(item, 'results')) ?? 0,
                top10_level_results:
                    num(field(item, 'top10_level_results')) ?? 0,
            };
        }),
    };
}

/** Null when the payload is not a usable venue map. */
export function mapVenueMap(raw: unknown): VenueMap | null {
    if (!isRaw(raw) || !Array.isArray(field(raw, 'venues'))) return null;
    return {
        seasons: list(field(raw, 'seasons'), num),
        attribution: str(field(raw, 'attribution')) ?? '',
        venues: list(field(raw, 'venues'), mapVenueMapCity),
    };
}
