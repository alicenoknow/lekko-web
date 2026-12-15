import { CalendarCategory } from '@/types/calendar';

/** Background/text classes per category, shared by badges and grid chips. */
export const CATEGORY_STYLES: Record<CalendarCategory, string> = {
    championship: 'bg-accent-dark text-primary-light',
    meeting: 'bg-accent-light text-primary-dark',
    road: 'bg-light-yellow text-primary-dark',
    cross_country: 'bg-light-green text-primary-dark',
    race_walk: 'bg-light-red text-primary-dark',
    other: 'bg-light-gray text-primary-dark',
};
