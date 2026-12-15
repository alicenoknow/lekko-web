import { BadgeTone } from '@/components/ui/Badge';
import { CalendarEvent, CalendarTier, isCalendarTier } from '@/types/calendar';
import { txt } from '@/nls/texts';

/** Badge and grid-chip colour of each competition class. */
export const TIER_TONE: Record<CalendarTier, BadgeTone> = {
    championship: 'accent',
    diamond_league: 'lime',
    continental_tour_gold: 'warn',
    indoor_tour_gold: 'ok',
    indoor_tour_silver: 'chip',
};

/** Solid classes for grid chips, per badge tone. */
export const CHIP_CLASS: Record<BadgeTone | 'plain', string> = {
    lime: 'bg-lime text-on-lime',
    accent: 'bg-accent text-on-dark',
    warn: 'bg-warn text-fg',
    ok: 'bg-ok text-fg',
    chip: 'bg-chip text-fg',
    violet: 'bg-violet text-on-lime',
    plain: 'border border-line-2 bg-surface text-fg',
};

/** Label of a tier; tiers without one in pl.json show their id. */
export function tierLabel(tier: string): string {
    return isCalendarTier(tier)
        ? txt.calendar.tiers[tier]
        : tier.replace(/_/g, ' ');
}

export function eventTone(event: CalendarEvent): BadgeTone | 'plain' {
    if (isCalendarTier(event.tier)) return TIER_TONE[event.tier];
    if (event.tier) return 'chip';
    return event.category === 'championship' ? 'accent' : 'plain';
}

/** Class label of an event: its tier, else its category. */
export function eventClassLabel(event: CalendarEvent): string {
    return event.tier
        ? tierLabel(event.tier)
        : txt.calendar.categories[event.category];
}

export function isChampionship(event: CalendarEvent): boolean {
    return event.tier === 'championship' || event.category === 'championship';
}
