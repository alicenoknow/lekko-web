import {
    VenueMap,
    WorldToplist,
    WorldToplistEvent,
    WorldToplistQuery,
} from './types';

// Everything here is made up: placeholder athletes and round, fictional
// numbers. No real results.

export const mockToplistEvents: WorldToplistEvent[] = [
    { id: '100m', name: '100 m' },
    { id: '200m', name: '200 m' },
    { id: '400m', name: '400 m' },
    { id: '800m', name: '800 m' },
    { id: '1500m', name: '1500 m' },
    { id: '5000m', name: '5000 m' },
    { id: 'high-jump', name: 'Skok wzwyż' },
    { id: 'pole-vault', name: 'Skok o tyczce' },
    { id: 'long-jump', name: 'Skok w dal' },
    { id: 'shot-put', name: 'Pchnięcie kulą' },
    { id: 'javelin-throw', name: 'Rzut oszczepem' },
];

/** Best mark and the step to the next place; `time` marks get slower. */
const MARKS: Record<string, { best: number; step: number; time?: true }> = {
    '100m': { best: 10.0, step: 0.05, time: true },
    '200m': { best: 20.0, step: 0.1, time: true },
    '400m': { best: 45.0, step: 0.2, time: true },
    '800m': { best: 105.0, step: 0.5, time: true },
    '1500m': { best: 210.0, step: 1, time: true },
    '5000m': { best: 780.0, step: 3, time: true },
    'high-jump': { best: 2.3, step: 0.01 },
    'pole-vault': { best: 5.9, step: 0.05 },
    'long-jump': { best: 8.4, step: 0.05 },
    'shot-put': { best: 22.0, step: 0.1 },
    'javelin-throw': { best: 90.0, step: 0.5 },
};

const WIND_EVENTS = new Set(['100m', '200m', 'long-jump']);
const WINDS = ['+1.0', '0.0', '-0.5', '+2.0', '+0.5'];
const COUNTRIES = ['POL', 'USA', 'KEN', 'JAM', 'GBR', 'ETH', 'NOR', 'JPN'];
const VENUES = ['Chorzów', 'Bydgoszcz', 'Toruń', 'Warszawa', 'Poznań'];
const MOCK_SEASON = 2026;

function formatMark(value: number, time: boolean): string {
    if (!time || value < 60) return value.toFixed(2);
    const minutes = Math.floor(value / 60);
    return `${minutes}:${(value - minutes * 60).toFixed(2).padStart(5, '0')}`;
}

export function mockWorldToplist({
    event,
    sex,
    list,
}: WorldToplistQuery): WorldToplist | null {
    const meta = mockToplistEvents.find((e) => e.id === event);
    const marks = MARKS[event];
    if (!meta || !marks) return null;
    const time = marks.time ?? false;
    // Women's and season lists are shifted so every list looks different.
    const offset = (sex === 'F' ? 10 : 0) + (list === 'season' ? 4 : 0);
    const label =
        sex === 'F' ? 'Zawodniczka Przykładowa' : 'Zawodnik Przykładowy';
    return {
        event: meta,
        sex,
        list,
        season: list === 'season' ? MOCK_SEASON : null,
        sourceUrl: 'https://worldathletics.org/records/toplists',
        fetchedAt: `${MOCK_SEASON}-12-01T06:00:00Z`,
        rows: Array.from({ length: 10 }, (_, i) => {
            const rank = i + offset;
            const year =
                list === 'season' ? MOCK_SEASON : 2000 + ((i * 7) % 25);
            return {
                place: i + 1,
                mark: formatMark(
                    marks.best + (time ? 1 : -1) * marks.step * rank,
                    time
                ),
                wind: WIND_EVENTS.has(event) ? WINDS[i % WINDS.length]! : null,
                name: `${label} ${i + 1}`,
                country: COUNTRIES[(i + offset) % COUNTRIES.length]!,
                venue: VENUES[i % VENUES.length]!,
                date: `${year}-0${5 + (i % 4)}-${String(10 + i).padStart(2, '0')}`,
            };
        }),
    };
}

const seasons = (base: number) =>
    [2024, 2025, 2026].map((season, i) => ({
        season,
        meetings: base + i,
        results: (base + i) * 100,
        top10_level_results: base + i * 2,
    }));

export const mockVenueMap: VenueMap = {
    seasons: [2024, 2025, 2026],
    attribution: 'Dane przykładowe: lekko.space, na podstawie wyników zawodów.',
    venues: [
        {
            city: 'Chorzów',
            lon: 18.97,
            lat: 50.29,
            sprint_effect_pct: 0.5,
            seasons: seasons(10),
        },
        {
            city: 'Bydgoszcz',
            lon: 18.0,
            lat: 53.12,
            sprint_effect_pct: -0.2,
            seasons: seasons(20),
        },
        {
            city: 'Toruń',
            lon: 18.6,
            lat: 53.01,
            sprint_effect_pct: null,
            seasons: seasons(15),
        },
        {
            city: 'Warszawa',
            lon: 21.01,
            lat: 52.23,
            sprint_effect_pct: 0.1,
            seasons: seasons(30),
        },
    ],
};
