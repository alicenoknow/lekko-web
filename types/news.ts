import { PaginationInfo } from '@/types/pagination';

export type NewsStatus = 'draft' | 'published';

export interface NewsPost {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    image_url: string | null;
    status: NewsStatus;
    /** Null for drafts that were never published. */
    published_at: string | null;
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
    author_name: string;
    calendar_event_id: number | null;
}
