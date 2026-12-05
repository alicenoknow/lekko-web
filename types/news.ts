import { PaginationInfo } from '@/types/pagination';

export interface NewsPost {
    id: number;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    image_url: string | null;
    published_at: string;
}

export type NewsListItem = Omit<NewsPost, 'content'>;

export interface NewsData {
    data: readonly NewsListItem[];
    pagination_info: PaginationInfo;
}
