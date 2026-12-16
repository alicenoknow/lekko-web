/** Public, Polish-language routes. Old English paths redirect here (next.config.mjs). */
export const ROUTES = {
    home: '/',
    news: '/aktualnosci',
    calendar: '/kalendarz',
    broadcasts: '/transmisje',
    season: '/sezon',
    rankings: '/rankingi',
    venues: '/stadiony',
    typer: '/typer',
    fun: '/rozrywka',
    other: '/inne',
    account: '/konto',
    login: '/user/login',
    register: '/user/register',
    terms: '/terms-of-service',
    privacy: '/privacy-policy',
} as const;

export function newsPostPath(slug: string): string {
    return `${ROUTES.news}/${encodeURIComponent(slug)}`;
}

export function venuePath(slug: string): string {
    return `${ROUTES.venues}/${encodeURIComponent(slug)}`;
}

/** List path with optional category and search filters. */
export function newsListPath(
    page = 1,
    category?: string,
    searchTerm?: string
): string {
    const query = new URLSearchParams();
    if (category) query.set('kategoria', category);
    if (searchTerm) query.set('szukaj', searchTerm);
    if (page > 1) query.set('page', String(page));
    const search = query.toString();
    return search ? `${ROUTES.news}?${search}` : ROUTES.news;
}

export interface CalendarFilters {
    /** `hala`, `stadion` or `ulica`. */
    place?: string | null | undefined;
    /** A `CalendarTier` id. */
    tier?: string | null | undefined;
}

/**
 * `currentMonth` (YYYY-MM) is the default view and gets the bare path.
 * Filters ride along as `miejsce` and `klasa`.
 */
export function calendarPath(
    month?: string,
    currentMonth?: string,
    filters: CalendarFilters = {}
): string {
    const query = new URLSearchParams();
    if (month && month !== currentMonth) query.set('month', month);
    if (filters.place) query.set('miejsce', filters.place);
    if (filters.tier) query.set('klasa', filters.tier);
    const search = query.toString();
    return search ? `${ROUTES.calendar}?${search}` : ROUTES.calendar;
}

/** Anchor of an event in the calendar lists. */
export function calendarEventAnchor(id: number): string {
    return `impreza-${id}`;
}
