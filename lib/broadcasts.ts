import { BroadcastWithEvent } from '@/types/broadcasts';
import { todayIsoDate } from '@/lib/dateUtils';

export const BROADCAST_WINDOW_DAYS = 14;

const TIME_ZONE = 'Europe/Warsaw';

export interface BroadcastDay {
    /** Polish calendar date, YYYY-MM-DD. */
    date: string;
    broadcasts: BroadcastWithEvent[];
}

/** Shifts a date-only string by whole days. */
export function addDays(date: string, days: number): string {
    const shifted = new Date(`${date}T00:00:00Z`);
    shifted.setUTCDate(shifted.getUTCDate() + days);
    return shifted.toISOString().slice(0, 10);
}

/** Today plus the following 13 days, as inclusive date-only bounds. */
export function broadcastWindow(today: string = todayIsoDate()): {
    from: string;
    to: string;
} {
    return { from: today, to: addDays(today, BROADCAST_WINDOW_DAYS - 1) };
}

/** Polish calendar date (YYYY-MM-DD) of an ISO datetime. */
export function warsawDate(iso: string): string {
    return todayIsoDate(new Date(iso));
}

/**
 * Groups broadcasts by the Polish calendar day they start on. Days and the
 * broadcasts within them come out in chronological order.
 */
export function groupBroadcastsByDay(
    broadcasts: readonly BroadcastWithEvent[]
): BroadcastDay[] {
    const sorted = [...broadcasts]
        .filter((b) => !isNaN(Date.parse(b.starts_at)))
        .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at));
    const days: BroadcastDay[] = [];
    for (const broadcast of sorted) {
        const date = warsawDate(broadcast.starts_at);
        const last = days[days.length - 1];
        if (last?.date === date) last.broadcasts.push(broadcast);
        else days.push({ date, broadcasts: [broadcast] });
    }
    return days;
}

/** Polish wall-clock time, e.g. "18:30". */
export function formatTime(iso: string): string {
    const date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('pl-PL', {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: TIME_ZONE,
    }).format(date);
}

/** Heading for a date-only string, e.g. "wtorek, 15 grudnia". */
export function formatDayHeading(date: string): string {
    return new Intl.DateTimeFormat('pl-PL', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC',
    }).format(new Date(`${date}T00:00:00Z`));
}

/** UTC offset of Polish time on the given day, e.g. "+01:00". */
export function warsawOffset(date: string): string {
    const name = new Intl.DateTimeFormat('en-US', {
        timeZone: TIME_ZONE,
        timeZoneName: 'longOffset',
    })
        .formatToParts(new Date(`${date}T12:00:00Z`))
        .find((part) => part.type === 'timeZoneName')?.value;
    return name?.replace('GMT', '') || '+00:00';
}

/** `datetime-local` value (Polish wall-clock time) of an ISO datetime. */
export function toWarsawLocal(iso: string): string {
    const time = formatTime(iso);
    return time ? `${warsawDate(iso)}T${time}` : '';
}

/** ISO datetime with offset from a Polish `datetime-local` value. */
export function fromWarsawLocal(local: string): string {
    return `${local.slice(0, 16)}:00${warsawOffset(local.slice(0, 10))}`;
}
