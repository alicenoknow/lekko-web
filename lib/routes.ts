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

/** List path for a page and an optional category filter. */
export function newsListPath(page = 1, category?: string): string {
    const query = new URLSearchParams();
    if (category) query.set('kategoria', category);
    if (page > 1) query.set('page', String(page));
    const search = query.toString();
    return search ? `${ROUTES.news}?${search}` : ROUTES.news;
}

/** `currentMonth` (YYYY-MM) is the default view and gets the bare path. */
export function calendarPath(month?: string, currentMonth?: string): string {
    return !month || month === currentMonth
        ? ROUTES.calendar
        : `${ROUTES.calendar}?month=${month}`;
}
