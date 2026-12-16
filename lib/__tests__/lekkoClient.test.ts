import { afterEach, describe, it, expect, vi } from 'vitest';
import {
    mapPolishRanking,
    mapWorldToplistEvents,
    mapVenueMap,
    mapWorldToplist,
} from '../lekko/mapping';
import { findVenueCity } from '../lekko/client';
import { mockVenueMap } from '../lekko/mocks';

const toplist = {
    event: { id: '100m', name: '100 m' },
    sex: 'F',
    list: 'season',
    season: 2026,
    sourceUrl: 'https://example.com/list',
    fetchedAt: '2026-12-01T06:00:00Z',
    rows: [
        {
            place: 2,
            mark: '11.00',
            wind: null,
            name: 'B',
            country: 'POL',
            venue: null,
            date: null,
        },
        {
            place: 1,
            mark: '10.90',
            wind: '+1.0',
            name: 'A',
            country: 'POL',
            venue: 'Chorzów',
            date: '2026-08-23',
        },
    ],
};

describe('lekko mapping', () => {
    it('maps a camelCase toplist and sorts rows by place', () => {
        const mapped = mapWorldToplist(toplist);
        expect(mapped).toMatchObject({
            event: { id: '100m', name: '100 m' },
            sex: 'F',
            list: 'season',
            season: 2026,
            sourceUrl: 'https://example.com/list',
            fetchedAt: '2026-12-01T06:00:00Z',
        });
        expect(mapped!.rows.map((r) => r.name)).toEqual(['A', 'B']);
        expect(mapped!.rows[0]).toEqual({
            place: 1,
            mark: '10.90',
            wind: '+1.0',
            name: 'A',
            country: 'POL',
            venue: 'Chorzów',
            date: '2026-08-23',
        });
    });

    it('maps a snake_case toplist to the same result', () => {
        const { sourceUrl, fetchedAt, ...rest } = toplist;
        expect(
            mapWorldToplist({
                ...rest,
                source_url: sourceUrl,
                fetched_at: fetchedAt,
            })
        ).toEqual(mapWorldToplist(toplist));
    });

    it('maps the current world toplist fields and filters the event catalog', () => {
        expect(
            mapWorldToplist({
                ...toplist,
                scope: 'all_time',
                rows: [
                    {
                        rank: 1,
                        mark: '10.49',
                        wind: 0.0,
                        athleteName: 'Florence Griffith Joyner',
                        nationality: 'USA',
                        venue: 'Indianapolis',
                        resultDate: '1988-07-16',
                    },
                ],
            })
        ).toMatchObject({
            list: 'all-time',
            rows: [
                {
                    place: 1,
                    name: 'Florence Griffith Joyner',
                    country: 'USA',
                    date: '1988-07-16',
                    wind: '0.0',
                },
            ],
        });

        const event = { id: '60m-indoor', name: '60 m (hala)' };
        expect(
            mapWorldToplistEvents(
                [
                    { sex: 'M', scope: 'all_time', event },
                    { sex: 'F', scope: 'all_time', event: toplist.event },
                    { sex: 'F', scope: 'season', event },
                ],
                { sex: 'F', list: 'season' }
            )
        ).toEqual([event]);
    });

    it('filters stored world toplists by season', () => {
        const event = {
            id: '60m-indoor',
            name: '60 m (hala)',
            environment: 'INDOOR',
        };
        const stored = [
            { event: toplist.event, sex: 'F', scope: 'season', season: 2026 },
            { event, sex: 'F', scope: 'season', season: 2027 },
        ];
        expect(
            mapWorldToplistEvents(stored, {
                sex: 'F',
                list: 'season',
                season: 2027,
            })
        ).toEqual([event]);
        expect(
            mapWorldToplistEvents(stored, {
                sex: 'F',
                list: 'season',
                season: 2028,
            })
        ).toEqual([]);
    });

    it('maps national rankings with their pagination', () => {
        expect(
            mapPolishRanking({
                data: [
                    {
                        rank: 11,
                        athlete: { name: 'Zawodniczka' },
                        performance: {
                            mark: { display: '11.50' },
                            wind: 0.9,
                            date: '2026-06-26',
                            competition: { city: 'Zagreb' },
                        },
                    },
                ],
                pagination: { page: 2, pageSize: 10, pages: 3, total: 25 },
            })
        ).toMatchObject({
            rows: [{ place: 11, mark: '11.50', wind: '+0.9', venue: 'Zagreb' }],
            pagination: { prev_page: 1, next_page: 3 },
        });
    });

    it('rejects payloads that are not a toplist', () => {
        expect(mapWorldToplist(null)).toBeNull();
        expect(mapWorldToplist([])).toBeNull();
        expect(mapWorldToplist({ ...toplist, sex: 'X' })).toBeNull();
        expect(
            mapWorldToplist({ ...toplist, sourceUrl: undefined })
        ).toBeNull();
    });

    it('drops malformed rows instead of failing the list', () => {
        const mapped = mapWorldToplist({
            ...toplist,
            rows: [...toplist.rows, { place: 'x' }, null],
        });
        expect(mapped!.rows).toHaveLength(2);
    });

    it('maps the venue map in either casing', () => {
        const snake = mapVenueMap(mockVenueMap);
        expect(snake).toEqual(mockVenueMap);
        const camel = mapVenueMap({
            ...mockVenueMap,
            venues: mockVenueMap.venues.map(
                ({ sprint_effect_pct, seasons, ...venue }) => ({
                    ...venue,
                    sprintEffectPct: sprint_effect_pct,
                    seasons: seasons.map(
                        ({ top10_level_results, ...season }) => ({
                            ...season,
                            top10LevelResults: top10_level_results,
                        })
                    ),
                })
            ),
        });
        expect(camel).toEqual(mockVenueMap);
        expect(mapVenueMap({ attribution: 'x' })).toBeNull();
    });
});

describe('findVenueCity', () => {
    it('matches lekko_city to a city, ignoring case and spaces', () => {
        expect(findVenueCity(mockVenueMap, ' chorzów ')?.city).toBe('Chorzów');
    });

    it('returns null without a match, a city or a map', () => {
        expect(findVenueCity(mockVenueMap, 'Białystok')).toBeNull();
        expect(findVenueCity(mockVenueMap, null)).toBeNull();
        expect(findVenueCity(null, 'Chorzów')).toBeNull();
    });
});

describe('lekko client', () => {
    const query = { event: '100m', sex: 'F', list: 'season' } as const;

    async function loadClient(env: { url?: string; mocks: boolean }) {
        vi.resetModules();
        vi.stubEnv('LEKKO_API_URL', env.url ?? '');
        vi.stubEnv('NEXT_PUBLIC_USE_MOCK_API', env.mocks ? 'true' : 'false');
        return import('../lekko/client');
    }

    const stubFetch = (impl: () => Promise<unknown>) => {
        const fetchMock = vi.fn((..._args: unknown[]) => impl());
        vi.stubGlobal('fetch', fetchMock);
        return fetchMock;
    };
    const json =
        (body: unknown, ok = true) =>
        () =>
            Promise.resolve({ ok, json: () => Promise.resolve(body) });

    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it('requests the list from LEKKO_API_URL and unwraps `data`', async () => {
        const fetchMock = stubFetch(json({ data: toplist, meta: {} }));
        const client = await loadClient({
            url: 'https://lekko.test/',
            mocks: false,
        });
        const result = await client.fetchWorldToplist(query);
        expect(fetchMock.mock.calls[0]?.[0]).toBe(
            'https://lekko.test/api/v1/world-toplists?event=100m&sex=F&scope=season'
        );
        expect(result?.rows[0]?.name).toBe('A');
    });

    it('requests exact season rankings and rejects a different world season', async () => {
        const fetchMock = stubFetch(json({ data: toplist }));
        const client = await loadClient({
            url: 'https://lekko.test/',
            mocks: false,
        });
        expect(
            await client.fetchWorldToplist({ ...query, season: 2027 })
        ).toBeNull();
        await client.fetchPolishRanking({ ...query, season: 2027 }, 2);

        expect(fetchMock.mock.calls[0]?.[0]).toBe(
            'https://lekko.test/api/v1/world-toplists?event=100m&sex=F&scope=season&season=2027'
        );
        expect(fetchMock.mock.calls[1]?.[0]).toBe(
            'https://lekko.test/api/v1/rankings?event=100m&sex=F&ranking=season&season=2027&page=2&limit=10'
        );
    });

    it('uses the public API origin for rankings when LEKKO_API_URL is unset', async () => {
        const fetchMock = stubFetch(json({ data: toplist }));
        const client = await loadClient({ mocks: false });
        expect((await client.fetchWorldToplist(query))?.rows[0]?.name).toBe(
            'A'
        );
        expect(fetchMock.mock.calls[0]?.[0]).toBe(
            'https://lekko.space/api/v1/world-toplists?event=100m&sex=F&scope=season'
        );
        fetchMock.mockClear();
        expect(await client.fetchVenueMap()).toBeNull();
        expect(await client.fetchVenueCityStats('Chorzów')).toBeNull();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('still permits venue fixtures without LEKKO_API_URL in mock mode', async () => {
        const client = await loadClient({ mocks: true });
        expect((await client.fetchVenueCityStats('Chorzów'))?.city.city).toBe(
            'Chorzów'
        );
        expect(await client.fetchVenueCityStats('Białystok')).toBeNull();
        expect(await client.fetchVenueCityStats(null)).toBeNull();
    });

    it.each([
        ['a network error', () => Promise.reject(new Error('down'))],
        ['an error status', json({ error: 'nope' }, false)],
        ['an unusable body', json({ data: { rows: 'nope' } })],
        [
            'invalid JSON',
            () =>
                Promise.resolve({
                    ok: true,
                    json: () => Promise.reject(new Error('bad')),
                }),
        ],
    ])('fails soft on %s', async (_name, impl) => {
        stubFetch(impl);
        const off = await loadClient({
            url: 'https://lekko.test',
            mocks: false,
        });
        expect(await off.fetchWorldToplist(query)).toBeNull();
        expect(await off.fetchVenueMap()).toBeNull();

        const on = await loadClient({ url: 'https://lekko.test', mocks: true });
        expect(await on.fetchWorldToplist(query)).toBeNull();
        expect((await on.fetchVenueMap())?.venues.length).toBeGreaterThan(0);
    });
});
