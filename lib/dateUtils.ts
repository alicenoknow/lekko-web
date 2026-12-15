export function toLocalDatetimeInputFormat(
    iso: string | null | undefined
): string {
    if (!iso) return '';
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** Parses ISO datetimes and date-only strings (treated as UTC midnight). */
function parseDate(value: string): Date {
    return new Date(DATE_ONLY.test(value) ? `${value}T00:00:00Z` : value);
}

function timeZoneFor(value: string): string {
    return DATE_ONLY.test(value) ? 'UTC' : 'Europe/Warsaw';
}

export function formatDate(value: string): string {
    const date = parseDate(value);
    if (isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('pl-PL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: timeZoneFor(value),
    }).format(date);
}

export function formatDateRange(start: string, end?: string | null): string {
    if (!end || end === start) return formatDate(start);
    const startDate = parseDate(start);
    const endDate = parseDate(end);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()))
        return formatDate(start);
    return new Intl.DateTimeFormat('pl-PL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: timeZoneFor(start),
    }).formatRange(startDate, endDate);
}

/** Today's date in Poland as YYYY-MM-DD. */
export function todayIsoDate(now: Date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Warsaw',
    }).format(now);
}

/** Short Polish month name of a date, e.g. "lut". */
export function shortMonth(value: string): string {
    const date = parseDate(value);
    if (isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('pl-PL', {
        month: 'short',
        timeZone: timeZoneFor(value),
    })
        .format(date)
        .replace('.', '');
}

/** Day of the month of a date, in the same zone as `formatDate`. */
export function dayOfMonth(value: string): string {
    const date = parseDate(value);
    if (isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('pl-PL', {
        day: 'numeric',
        timeZone: timeZoneFor(value),
    }).format(date);
}

/** Day and short month, e.g. "7 lut". */
export function formatDayMonth(value: string): string {
    return `${dayOfMonth(value)} ${shortMonth(value)}`.trim();
}
