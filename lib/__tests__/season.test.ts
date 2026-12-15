import { describe, it, expect } from 'vitest';
import { broadcastRangeBounds, parseBroadcastRange } from '../broadcastRanges';
import { eventPlace, filterEvents, parseCalendarFilters } from '../calendar';
import { seasonBounds, seasonYear } from '../season';
import { CalendarEvent } from '@/types/calendar';

const event = (overrides: Partial<CalendarEvent>): CalendarEvent => ({
    id: 1,
    slug: 'x',
    name: 'X',
    start_date: '2027-02-01',
    end_date: null,
    location: 'Toruń',
    country: 'POL',
    category: 'meeting',
    details_url: null,
    results_url: null,
    environment: 'indoor',
    tier: null,
    lekko_competition_slugs: [],
    medal_note: null,
    ...overrides,
});

describe('season', () => {
    it('switches to the next year in November', () => {
        expect(seasonYear('2026-10-31')).toBe(2026);
        expect(seasonYear('2026-11-01')).toBe(2027);
        expect(seasonYear('2027-01-15')).toBe(2027);
        expect(seasonBounds(2027)).toEqual({
            from: '2027-01-01',
            to: '2027-12-31',
        });
    });
});

describe('calendar filters', () => {
    it('reads known values and drops the rest', () => {
        expect(
            parseCalendarFilters({ miejsce: 'hala', klasa: 'diamond_league' })
        ).toEqual({ place: 'hala', tier: 'diamond_league' });
        expect(
            parseCalendarFilters({ miejsce: 'kosmos', klasa: ['x'] })
        ).toEqual({ place: null, tier: null });
    });

    it('derives the place from category and environment', () => {
        expect(eventPlace(event({}))).toBe('hala');
        expect(eventPlace(event({ environment: 'outdoor' }))).toBe('stadion');
        expect(eventPlace(event({ category: 'road' }))).toBe('ulica');
        expect(
            eventPlace(event({ category: 'cross_country', environment: null }))
        ).toBeNull();
    });

    it('filters by place and tier together', () => {
        const events = [
            event({ id: 1, tier: 'indoor_tour_gold' }),
            event({ id: 2, tier: 'indoor_tour_silver' }),
            event({ id: 3, environment: 'outdoor', tier: 'diamond_league' }),
        ];
        expect(
            filterEvents(events, { place: 'hala', tier: null }).map((e) => e.id)
        ).toEqual([1, 2]);
        expect(
            filterEvents(events, {
                place: 'hala',
                tier: 'indoor_tour_gold',
            }).map((e) => e.id)
        ).toEqual([1]);
    });
});

describe('broadcast ranges', () => {
    it('falls back to the week and always starts today', () => {
        expect(parseBroadcastRange('miesiac')).toBe('miesiac');
        expect(parseBroadcastRange('rok')).toBe('tydzien');
        expect(broadcastRangeBounds('tydzien', '2026-12-15')).toEqual({
            from: '2026-12-15',
            to: '2026-12-21',
        });
        expect(broadcastRangeBounds('sezon', '2026-12-15')).toEqual({
            from: '2026-12-15',
            to: '2027-12-31',
        });
    });
});
