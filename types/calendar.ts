export const CALENDAR_CATEGORIES = [
    'championship',
    'meeting',
    'road',
    'cross_country',
    'other',
] as const;

export type CalendarCategory = (typeof CALENDAR_CATEGORIES)[number];

export interface CalendarEvent {
    id: number;
    name: string;
    start_date: string;
    end_date: string | null;
    location: string;
    country: string | null;
    category: CalendarCategory;
    details_url: string | null;
    results_url: string | null;
}

export type CalendarEventInput = Omit<CalendarEvent, 'id'>;

export interface CalendarData {
    data: readonly CalendarEvent[];
}

/** Date-only bounds (YYYY-MM-DD, Polish calendar date), inclusive. */
export interface CalendarParams {
    from?: string;
    to?: string;
}
