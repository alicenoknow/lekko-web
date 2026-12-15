import type { BadgeTone } from '@/components/ui/Badge';
import { NewsCategory } from '@/types/news';
import { txt } from '@/nls/texts';

/** Badge colour of each article section. */
export const NEWS_CATEGORY_TONE: Record<NewsCategory, BadgeTone> = {
    podsumowanie: 'lime',
    zapowiedz: 'warn',
    wywiad: 'accent',
    rozmowa: 'accent',
    felieton: 'warn',
    transmisje: 'ok',
    gra: 'ok',
    ksiazka: 'warn',
    film: 'chip',
    inne: 'chip',
};

/** Sections offered as filters on the main news list. */
export const NEWS_LIST_FILTERS = [
    'podsumowanie',
    'zapowiedz',
    'wywiad',
    'transmisje',
] as const satisfies readonly NewsCategory[];

export function newsCategoryLabel(category: NewsCategory): string {
    return txt.news.categories[category];
}

export function newsCategoryPlural(category: NewsCategory): string {
    return txt.news.categoriesPlural[category];
}

const WORDS_PER_MINUTE = 200;

/** Whole minutes needed to read a text, at least one. */
export function readingMinutes(content: string): number {
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
