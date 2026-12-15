/** Public, Polish-language routes. Old English paths redirect here (next.config.mjs). */
export const ROUTES = {
    home: '/',
    news: '/aktualnosci',
    calendar: '/kalendarz',
    terms: '/terms-of-service',
    privacy: '/privacy-policy',
} as const;

export function newsPostPath(slug: string): string {
    return `${ROUTES.news}/${encodeURIComponent(slug)}`;
}

export function newsListPath(page = 1): string {
    return page > 1 ? `${ROUTES.news}?page=${page}` : ROUTES.news;
}

/** `currentMonth` (YYYY-MM) is the default view and gets the bare path. */
export function calendarPath(month?: string, currentMonth?: string): string {
    return !month || month === currentMonth
        ? ROUTES.calendar
        : `${ROUTES.calendar}?month=${month}`;
}
