import { addDays } from '@/lib/broadcasts';
import { seasonBounds, seasonYear } from '@/lib/season';

export const BROADCAST_RANGES = ['tydzien', 'miesiac', 'sezon'] as const;

export type BroadcastRange = (typeof BROADCAST_RANGES)[number];

export const DEFAULT_BROADCAST_RANGE: BroadcastRange = 'tydzien';

export function parseBroadcastRange(
    value: string | string[] | undefined
): BroadcastRange {
    const first = Array.isArray(value) ? value[0] : value;
    return BROADCAST_RANGES.includes(first as BroadcastRange)
        ? (first as BroadcastRange)
        : DEFAULT_BROADCAST_RANGE;
}

/** Inclusive date-only bounds, always starting today. */
export function broadcastRangeBounds(
    range: BroadcastRange,
    today: string
): { from: string; to: string } {
    if (range === 'tydzien') return { from: today, to: addDays(today, 6) };
    if (range === 'miesiac') return { from: today, to: addDays(today, 30) };
    return { from: today, to: seasonBounds(seasonYear(today)).to };
}
