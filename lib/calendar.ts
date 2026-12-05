import { CalendarEvent, CalendarEventInput } from '@/types/calendar';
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
