import {
    CalendarEvent,
    CalendarEventInput,
    CalendarTier,
    isCalendarTier,
} from '@/types/calendar';
import { isValidUrl } from '@/lib/url';
import { txt } from '@/nls/texts';

export interface CalendarMonthGroup {
    key: string;
    label: string;
    events: CalendarEvent[];
}

const monthFormatter = new Intl.DateTimeFormat('pl-PL', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
});

export function monthLabel(key: string): string {
    const label = monthFormatter.format(new Date(`${key}-01T00:00:00Z`));
    return label.charAt(0).toUpperCase() + label.slice(1);
}

export function isPastEvent(event: CalendarEvent, today: string): boolean {
    return (event.end_date ?? event.start_date) < today;
}

/** Sorts by start date (ascending, or descending) and groups by month. */
export function groupEventsByMonth(
    events: readonly CalendarEvent[],
    order: 'asc' | 'desc' = 'asc'
): CalendarMonthGroup[] {
    const sorted = [...events].sort((a, b) =>
        order === 'asc'
            ? a.start_date.localeCompare(b.start_date)
            : b.start_date.localeCompare(a.start_date)
    );
    const groups: CalendarMonthGroup[] = [];
    for (const event of sorted) {
        const key = event.start_date.slice(0, 7);
        let group = groups[groups.length - 1];
        if (!group || group.key !== key) {
            group = { key, label: monthLabel(key), events: [] };
            groups.push(group);
        }
        group.events.push(event);
    }
    return groups;
}

/** Splits a comma/whitespace separated list, dropping blanks and duplicates. */
export function parseSlugList(value: string): string[] {
    return [...new Set(value.split(/[\s,]+/).filter(Boolean))];
}

/** Client-side validation; returns a Polish error message or null. */
export function validateCalendarInput(
    input: CalendarEventInput
): string | null {
    if (!input.name.trim() || !input.start_date || !input.location.trim())
        return txt.admin.calendar.requiredFields;
    if (input.end_date && input.end_date < input.start_date)
        return txt.admin.calendar.invalidDates;
    if (
        (input.details_url && !isValidUrl(input.details_url)) ||
        (input.results_url && !isValidUrl(input.results_url))
    )
        return txt.admin.invalidUrl;
    return null;
}

// --- Month grid ---

export interface CalendarDay {
    /** YYYY-MM-DD */
    date: string;
    day: number;
    inMonth: boolean;
}

const MONTH_KEY = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isMonthKey(value: string | null | undefined): value is string {
    return !!value && MONTH_KEY.test(value);
}

function toIso(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function utcDate(key: string, day = 1): Date {
    const [y, m] = key.split('-').map(Number) as [number, number];
    return new Date(Date.UTC(y, m - 1, day));
}

/** Moves a YYYY-MM key by `delta` months. */
export function shiftMonth(key: string, delta: number): string {
    const date = utcDate(key);
    date.setUTCMonth(date.getUTCMonth() + delta);
    return toIso(date).slice(0, 7);
}

/** Full Monday-first weeks covering the month, padded with adjacent days. */
export function buildMonthGrid(key: string): CalendarDay[][] {
    const first = utcDate(key);
    const offset = (first.getUTCDay() + 6) % 7; // Monday = 0
    const cursor = new Date(first);
    cursor.setUTCDate(1 - offset);
    const weeks: CalendarDay[][] = [];
    do {
        const week: CalendarDay[] = [];
        for (let i = 0; i < 7; i++) {
            const date = toIso(cursor);
            week.push({
                date,
                day: cursor.getUTCDate(),
                inMonth: date.startsWith(key),
            });
            cursor.setUTCDate(cursor.getUTCDate() + 1);
        }
        weeks.push(week);
    } while (toIso(cursor).startsWith(key));
    return weeks;
}

export function eventsOnDay(
    events: readonly CalendarEvent[],
    date: string
): CalendarEvent[] {
    return events.filter(
        (e) => e.start_date <= date && (e.end_date ?? e.start_date) >= date
    );
}

/** Events overlapping the month, sorted by start date. */
export function eventsInMonth(
    events: readonly CalendarEvent[],
    key: string
): CalendarEvent[] {
    const from = `${key}-01`;
    const to = `${key}-31`;
    return events
        .filter(
            (e) => e.start_date <= to && (e.end_date ?? e.start_date) >= from
        )
        .sort((a, b) => a.start_date.localeCompare(b.start_date));
}

export const CALENDAR_PLACES = ['hala', 'stadion', 'ulica'] as const;

export type CalendarPlace = (typeof CALENDAR_PLACES)[number];

export function isCalendarPlace(value: unknown): value is CalendarPlace {
    return CALENDAR_PLACES.includes(value as CalendarPlace);
}

/** Where an event takes place, or null when it fits none of the filters. */
export function eventPlace(event: CalendarEvent): CalendarPlace | null {
    if (event.category === 'road' || event.category === 'race_walk')
        return 'ulica';
    if (event.environment === 'indoor') return 'hala';
    if (event.environment === 'outdoor' && event.category !== 'cross_country')
        return 'stadion';
    return null;
}

export interface CalendarFilterState {
    place: CalendarPlace | null;
    tier: CalendarTier | null;
}

/** Reads the `miejsce` and `klasa` query values; unknown values are dropped. */
export function parseCalendarFilters(params: {
    miejsce?: string | string[];
    klasa?: string | string[];
}): CalendarFilterState {
    const first = (value?: string | string[]) =>
        Array.isArray(value) ? value[0] : value;
    const place = first(params.miejsce);
    const tier = first(params.klasa);
    return {
        place: isCalendarPlace(place) ? place : null,
        tier: isCalendarTier(tier) ? tier : null,
    };
}

export function filterEvents<T extends CalendarEvent>(
    events: readonly T[],
    { place, tier }: CalendarFilterState
): T[] {
    return events.filter(
        (event) =>
            (!place || eventPlace(event) === place) &&
            (!tier || event.tier === tier)
    );
}

/** Events that have not finished yet, soonest first. */
export function upcomingEvents<T extends CalendarEvent>(
    events: readonly T[],
    today: string
): T[] {
    return events
        .filter((event) => !isPastEvent(event, today))
        .sort((a, b) => a.start_date.localeCompare(b.start_date));
}
