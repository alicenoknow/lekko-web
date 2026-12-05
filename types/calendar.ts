export interface CalendarEvent {
    id: number;
    name: string;
    start_date: string;
    end_date: string | null;
    location: string;
    country: string | null;
    details_url: string | null;
    results_url: string | null;
}

export interface CalendarData {
    data: readonly CalendarEvent[];
}

/** Date-only bounds (YYYY-MM-DD, Polish calendar date), inclusive. */
export interface CalendarParams {
    from?: string;
    to?: string;
}
