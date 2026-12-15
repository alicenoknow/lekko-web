import { PaginationInfo } from '@/types/pagination';

export type NewsStatus = 'draft' | 'published';

/** Article sections; ids are sent to the API, labels live in pl.json. */
export const NEWS_CATEGORIES = [
    'podsumowanie',
    'zapowiedz',
    'wywiad',
    'rozmowa',
    'felieton',
    'transmisje',
    'gra',
    'ksiazka',
    'film',
    'inne',
] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export const DEFAULT_NEWS_CATEGORY: NewsCategory = 'inne';

/** Shown on /rozrywka. */
export const FUN_CATEGORIES = [
    'gra',
    'ksiazka',
    'film',
] as const satisfies readonly NewsCategory[];

/** Shown on /inne. */
export const OTHER_CATEGORIES = [
    'wywiad',
    'rozmowa',
    'felieton',
    'inne',
] as const satisfies readonly NewsCategory[];

export function isNewsCategory(value: unknown): value is NewsCategory {
    return NEWS_CATEGORIES.includes(value as NewsCategory);
}

export interface NewsPost {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    image_url: string | null;
    category: NewsCategory;
    status: NewsStatus;
    /** Null for drafts that were never published. */
    published_at: string | null;
    /** Sent by the backend; the mocks leave it out. */
    created_at?: string;
    updated_at: string;
    author_name: string;
    /** Calendar event this post is about, if any. */
    calendar_event_id: number | null;
}

export type NewsListItem = Omit<NewsPost, 'content'>;

export interface NewsData {
    data: readonly NewsListItem[];
    pagination_info: PaginationInfo;
}

export interface NewsInput {
    title: string;
    excerpt: string;
    content: string;
    image_url: string | null;
    category: NewsCategory;
    author_name: string;
    calendar_event_id: number | null;
}
