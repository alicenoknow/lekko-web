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

/** Competition classes; ids are sent to the API, labels live in pl.json. */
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
    tier: CalendarTier | null;
    /** Matching competitions in lekko.space. */
    lekko_competition_slugs: string[];
    medal_note: string | null;
}

/** `slug` is assigned by the backend. */
export type CalendarEventInput = Omit<CalendarEvent, 'id' | 'slug'>;

export interface CalendarData {
    data: readonly CalendarEvent[];
}

/** Date-only bounds (YYYY-MM-DD, Polish calendar date), inclusive. */
export interface CalendarParams {
    from?: string;
    to?: string;
}
