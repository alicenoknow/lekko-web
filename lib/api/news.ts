import axios from 'axios';
import { NewsData, NewsListItem, NewsPost } from '@/types/news';
import { handleError, isApiError } from './common';
import { mockDelay, USE_MOCK_API } from './mocks';
import { mockNews } from './mocks/news';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;
export const NEWS_PAGE_SIZE = 5;

export class NewsNotFoundError extends Error {
    constructor(slug: string) {
        super(`News post not found: ${slug}`);
        this.name = 'NewsNotFoundError';
    }
}

export async function fetchNews(page = 1): Promise<NewsData> {
    if (USE_MOCK_API) return mockDelay(paginateMockNews(page));

    const res = await axios.get(`${API_URL}/api/v1/news`, {
        params: { page_no: page },
    });
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}

export async function fetchNewsBySlug(slug: string): Promise<NewsPost> {
    if (USE_MOCK_API) {
        const post = mockNews.find((n) => n.slug === slug);
        if (!post) {
            await mockDelay(null);
            throw new NewsNotFoundError(slug);
        }
        return mockDelay(post);
    }

    try {
        const res = await axios.get(
            `${API_URL}/api/v1/news/${encodeURIComponent(slug)}`
        );
        if (isApiError(res.data)) throw handleError(res.data);
        return res.data;
    } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 404)
            throw new NewsNotFoundError(slug);
        throw error;
    }
}

export function paginateMockNews(page: number): NewsData {
    const total_count = mockNews.length;
    const total_pages = Math.max(1, Math.ceil(total_count / NEWS_PAGE_SIZE));
    const start = (page - 1) * NEWS_PAGE_SIZE;
    const data: NewsListItem[] = mockNews
        .slice(start, start + NEWS_PAGE_SIZE)
        .map(({ content: _content, ...item }) => item);
    return {
        data,
        pagination_info: {
            count: data.length,
            total_count,
            total_pages,
            current_page: page,
            next_page: page < total_pages ? page + 1 : null,
            prev_page: page > 1 ? page - 1 : null,
            is_first_page: page === 1,
            is_last_page: page >= total_pages,
            is_out_of_range_page: page < 1 || page > total_pages,
        },
    };
}
