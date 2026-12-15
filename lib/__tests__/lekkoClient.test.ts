import { afterEach, describe, it, expect, vi } from 'vitest';
import { mapVenueMap, mapWorldToplist } from '../lekko/mapping';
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
            'https://lekko.test/api/v1/world-toplists?event=100m&sex=F&list=season'
        );
        expect(result?.rows[0]?.name).toBe('A');
    });

    it('does not call the network without LEKKO_API_URL', async () => {
        const fetchMock = stubFetch(json({ data: toplist }));
        const client = await loadClient({ mocks: false });
        expect(await client.fetchWorldToplist(query)).toBeNull();
        expect(await client.fetchWorldToplistEvents()).toBeNull();
        expect(await client.fetchVenueMap()).toBeNull();
        expect(await client.fetchVenueCityStats('Chorzów')).toBeNull();
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('uses the mock without LEKKO_API_URL when mocks are on', async () => {
        const client = await loadClient({ mocks: true });
        const result = await client.fetchWorldToplist(query);
        expect(result?.rows).toHaveLength(10);
        expect(result?.rows[0]?.name).toMatch(/Przykładowa/);
        expect(
            (await client.fetchWorldToplistEvents())?.length
        ).toBeGreaterThan(0);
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
        expect((await on.fetchWorldToplist(query))?.rows).toHaveLength(10);
        expect((await on.fetchVenueMap())?.venues.length).toBeGreaterThan(0);
    });
});
