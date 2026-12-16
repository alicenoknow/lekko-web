import type { VenueMap } from './types';

// Example venue statistics for local previews.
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
