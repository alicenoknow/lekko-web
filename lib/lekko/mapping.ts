import {
    PolishRanking,
    ToplistKind,
    ToplistSex,
    VenueMap,
    VenueMapCity,
    WorldToplist,
    WorldToplistEvent,
    WorldToplistQuery,
    RankingRow,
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
    const environment = field(raw, 'environment');
    const category = str(field(raw, 'category'));
    return id && name
        ? {
              id,
              name,
              ...((environment === 'INDOOR' || environment === 'OUTDOOR') && {
                  environment,
              }),
              ...(category && { category }),
          }
        : null;
}

function toplistKind(value: unknown): ToplistKind | null {
    if (value === 'all_time' || value === 'all-time') return 'all-time';
    return value === 'season' ? 'season' : null;
}

export function mapWorldToplistEvents(
    raw: unknown,
    selection?: Pick<WorldToplistQuery, 'sex' | 'list' | 'season'>
): WorldToplistEvent[] | null {
    if (!Array.isArray(raw)) return null;

    const events = new Map<string, WorldToplistEvent>();
    for (const entry of raw) {
        if (!isRaw(entry)) continue;
        if (
            selection &&
            (field(entry, 'sex') !== selection.sex ||
                toplistKind(field(entry, 'scope')) !== selection.list ||
                (selection.season !== undefined &&
                    field(entry, 'season') !== selection.season))
        )
            continue;
        const event = mapToplistEvent(field(entry, 'event'));
        if (event) events.set(event.id, event);
    }
    return [...events.values()];
}

export function mapPolishRankingEvents(
    raw: unknown,
    sex: ToplistSex
): WorldToplistEvent[] | null {
    if (!Array.isArray(raw)) return null;

    return list(raw, (entry) => {
        if (!isRaw(entry)) return null;
        const eventSex = field(entry, 'sex');
        return eventSex && eventSex !== sex ? null : mapToplistEvent(entry);
    });
}

function formatWind(value: unknown): string | null {
    const wind = num(value);
    return wind === null
        ? str(value)
        : `${wind > 0 ? '+' : ''}${wind.toFixed(1)}`;
}

function mapToplistRow(raw: unknown): RankingRow | null {
    if (!isRaw(raw)) return null;
    const place = num(field(raw, 'rank') ?? field(raw, 'place'));
    const mark = str(field(raw, 'mark'));
    const name = str(field(raw, 'athleteName') ?? field(raw, 'name'));
    if (place === null || !mark || !name) return null;
    return {
        place,
        mark,
        wind: formatWind(field(raw, 'wind')),
        name,
        country: str(field(raw, 'nationality') ?? field(raw, 'country')) ?? '',
        venue: str(field(raw, 'venue')),
        date: str(field(raw, 'resultDate') ?? field(raw, 'date')),
    };
}

/** Null when the payload is not a usable toplist. */
export function mapWorldToplist(raw: unknown): WorldToplist | null {
    if (!isRaw(raw)) return null;
    const event = mapToplistEvent(field(raw, 'event'));
    const sex = field(raw, 'sex');
    const kind = toplistKind(field(raw, 'scope') ?? field(raw, 'list'));
    const sourceUrl = str(field(raw, 'sourceUrl'));
    const fetchedAt = str(field(raw, 'fetchedAt'));
    if (
        !event ||
        (sex !== 'M' && sex !== 'F') ||
        !kind ||
        !sourceUrl ||
        !fetchedAt ||
        !Array.isArray(raw.rows)
    )
        return null;
    return {
        event,
        sex,
        list: kind,
        season: num(field(raw, 'season')),
        sourceUrl,
        fetchedAt,
        rows: list(raw.rows, mapToplistRow).sort((a, b) => a.place - b.place),
    };
}

function mapPolishRankingRow(raw: unknown): RankingRow | null {
    if (!isRaw(raw) || !isRaw(raw.athlete) || !isRaw(raw.performance))
        return null;

    const place = num(field(raw, 'rank'));
    const name = str(field(raw.athlete, 'name'));
    const mark =
        isRaw(raw.performance.mark) && str(raw.performance.mark.display);
    if (place === null || !name || !mark) return null;

    const competition = raw.performance.competition;
    return {
        place,
        mark,
        name,
        country: 'POL',
        wind: formatWind(field(raw.performance, 'wind')),
        venue: isRaw(competition) ? str(field(competition, 'city')) : null,
        date: str(field(raw.performance, 'date')),
    };
}

export function mapPolishRanking(raw: unknown): PolishRanking | null {
    if (!isRaw(raw) || !Array.isArray(raw.data) || !isRaw(raw.pagination))
        return null;

    const page = num(field(raw.pagination, 'page'));
    const pages = num(field(raw.pagination, 'pages'));
    const total = num(field(raw.pagination, 'total'));
    if (page === null || pages === null || total === null) return null;

    const rows = list(raw.data, mapPolishRankingRow);
    return {
        rows,
        pagination: {
            count: rows.length,
            total_count: total,
            current_page: page,
            total_pages: pages,
            next_page: page < pages ? page + 1 : null,
            prev_page: page > 1 ? page - 1 : null,
            is_first_page: page === 1,
            is_last_page: page >= pages,
            is_out_of_range_page: page > Math.max(1, pages),
        },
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
