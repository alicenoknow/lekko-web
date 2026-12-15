import { Broadcast } from '@/types/broadcasts';

export const CALENDAR_CATEGORIES = [
    'championship',
    'meeting',
    'road',
    'cross_country',
    'race_walk',
    'other',
] as const;

export type CalendarCategory = (typeof CALENDAR_CATEGORIES)[number];

export const CALENDAR_ENVIRONMENTS = ['indoor', 'outdoor'] as const;

export type CalendarEnvironment = (typeof CALENDAR_ENVIRONMENTS)[number];

/**
 * Competition classes with a label in pl.json. The backend accepts any
 * lowercase identifier (`TIER_PATTERN`), so an event can carry a tier that is
 * not listed here.
 */
export const CALENDAR_TIERS = [
    'championship',
    'diamond_league',
    'continental_tour_gold',
    'indoor_tour_gold',
    'indoor_tour_silver',
] as const;

export type CalendarTier = (typeof CALENDAR_TIERS)[number];

export function isCalendarTier(value: unknown): value is CalendarTier {
    return CALENDAR_TIERS.includes(value as CalendarTier);
}

/** Same rule as the backend's `slug_id` validator. */
export const TIER_PATTERN = /^[a-z0-9]+(_[a-z0-9]+)*$/;

export interface CalendarEvent {
    id: number;
    slug: string;
    name: string;
    start_date: string;
    end_date: string | null;
    location: string;
    country: string | null;
    category: CalendarCategory;
    details_url: string | null;
    results_url: string | null;
    environment: CalendarEnvironment | null;
    /** Usually a `CalendarTier`, but any lowercase identifier is valid. */
    tier: string | null;
    /** Matching competitions in lekko.space. */
    lekko_competition_slugs: string[];
    medal_note: string | null;
    /** Legacy text from the first calendar version; not shown. */
    description?: string | null;
    created_at?: string;
    updated_at?: string;
}

/** `GET /calendar/{id or slug}`: the event with its broadcasts. */
export interface CalendarEventDetails extends CalendarEvent {
    broadcasts: Broadcast[];
}

/**
 * Body of the calendar write endpoints. The backend assigns the slug once, on
 * create; `description` is left out so the backend keeps it.
 */
export type CalendarEventInput = Omit<
    CalendarEvent,
    'id' | 'slug' | 'description' | 'created_at' | 'updated_at'
>;

export interface CalendarData {
    data: readonly CalendarEvent[];
}

/** Date-only bounds (YYYY-MM-DD, Polish calendar date), inclusive. */
export interface CalendarParams {
    from?: string;
    to?: string;
}
