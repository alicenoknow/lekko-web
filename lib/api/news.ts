import axios from 'axios';
import {
    NewsCategory,
    NewsData,
    NewsInput,
    NewsListItem,
    NewsPost,
    NewsStatus,
} from '@/types/news';
import { PaginationInfo } from '@/types/pagination';
import {
    apiRequest,
    EmptyResponse,
    getAuthConfig,
    handleError,
    isNotFoundResponse,
} from './common';
import { mockDelay, mockNotFoundError, nextId, USE_MOCK_API } from './mocks';
import { mockNews, mockValidateNews, uniqueSlug } from './mocks/news';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;
// Sent as `per_page`: the backend defaults to 20 (max 100).
export const NEWS_PAGE_SIZE = 7;
export const ADMIN_NEWS_PAGE_SIZE = 10;

export class NewsNotFoundError extends Error {
    constructor(slug: string) {
        super(`News post not found: ${slug}`);
        this.name = 'NewsNotFoundError';
    }
}

// --- Public ---

/** Published posts, newest first; `category` narrows the list to one section. */
export async function fetchNews(
    page = 1,
    category?: NewsCategory
): Promise<NewsData> {
    if (USE_MOCK_API) return mockDelay(paginateMockNews(page, category));

    return apiRequest<NewsData>(() =>
        axios.get(`${API_URL}/api/v1/news`, {
            params: {
                page_no: page,
                per_page: NEWS_PAGE_SIZE,
                ...(category && { category }),
            },
        })
    );
}

export async function fetchNewsBySlug(slug: string): Promise<NewsPost> {
    if (USE_MOCK_API) {
        const post = mockNews.find(
            (n) => n.slug === slug && n.status === 'published'
        );
        if (!post) {
            await mockDelay(null);
            throw new NewsNotFoundError(slug);
        }
        return mockDelay({ ...post });
    }

    // Checked before `apiRequest` turns the error body into a message.
    return apiRequest<NewsPost>(() =>
        axios
            .get(`${API_URL}/api/v1/news/${encodeURIComponent(slug)}`)
            .catch((error: unknown) => {
                if (isNotFoundResponse(error))
                    throw new NewsNotFoundError(slug);
                throw error;
            })
    );
}

// --- Editor (roles editor or admin) ---

/** All posts, drafts included, newest first. */
export async function fetchAdminNews(
    token: string,
    page = 1
): Promise<NewsData> {
    if (USE_MOCK_API)
        return mockDelay(paginateNews(mockNews, page, ADMIN_NEWS_PAGE_SIZE));

    return apiRequest<NewsData>(() =>
        axios.get(`${API_URL}/api/v1/admin/news`, {
            ...getAuthConfig(token),
            params: { page_no: page, per_page: ADMIN_NEWS_PAGE_SIZE },
        })
    );
}

export async function fetchAdminNewsById(
    token: string,
    id: number
): Promise<NewsPost> {
    if (USE_MOCK_API) return mockDelay({ ...findMock(id) });

    return apiRequest<NewsPost>(() =>
        axios.get(`${API_URL}/api/v1/admin/news/${id}`, getAuthConfig(token))
    );
}

export async function createNews(
    input: NewsInput,
    token: string
): Promise<NewsPost> {
    if (USE_MOCK_API) {
        const error = mockValidateNews(input);
        if (error) throw handleError(error);
        const post: NewsPost = {
            ...pickNewsInput(input),
            id: nextId(mockNews),
            slug: uniqueSlug(input.title),
            status: 'draft',
            published_at: null,
            updated_at: new Date().toISOString(),
        };
        mockNews.unshift(post);
        return mockDelay({ ...post });
    }

    return apiRequest<NewsPost>(() =>
        axios.post(`${API_URL}/api/v1/news`, input, getAuthConfig(token))
    );
}

export async function updateNews(
    id: number,
    input: NewsInput,
    token: string
): Promise<NewsPost> {
    if (USE_MOCK_API) {
        const error = mockValidateNews(input);
        if (error) throw handleError(error);
        const post = findMock(id);
        Object.assign(post, pickNewsInput(input), {
            // Like the backend: the slug follows the title until the first
            // publish, then it is the post's fixed public address.
            slug: post.published_at ? post.slug : uniqueSlug(input.title, id),
            updated_at: new Date().toISOString(),
        });
        return mockDelay({ ...post });
    }

    return apiRequest<NewsPost>(() =>
        axios.put(`${API_URL}/api/v1/news/${id}`, input, getAuthConfig(token))
    );
}

export async function setNewsStatus(
    id: number,
    status: NewsStatus,
    token: string
): Promise<NewsPost> {
    if (USE_MOCK_API) {
        const post = findMock(id);
        post.status = status;
        post.updated_at = new Date().toISOString();
        if (status === 'published' && !post.published_at)
            post.published_at = new Date().toISOString();
        return mockDelay({ ...post });
    }

    const action = status === 'published' ? 'publish' : 'unpublish';
    return apiRequest<NewsPost>(() =>
        axios.post(
            `${API_URL}/api/v1/news/${id}/${action}`,
            undefined,
            getAuthConfig(token)
        )
    );
}

export async function deleteNews(
    id: number,
    token: string
): Promise<EmptyResponse> {
    if (USE_MOCK_API) {
        mockNews.splice(mockNews.indexOf(findMock(id)), 1);
        return mockDelay({});
    }

    return apiRequest<EmptyResponse>(() =>
        axios.delete(`${API_URL}/api/v1/news/${id}`, getAuthConfig(token))
    );
}

// --- Mock helpers ---

/** Public view of the mock store: published posts only. */
export function paginateMockNews(
    page: number,
    category?: NewsCategory
): NewsData {
    return paginateNews(
        mockNews.filter(
            (n) =>
                n.status === 'published' &&
                (!category || n.category === category)
        ),
        page,
        NEWS_PAGE_SIZE
    );
}

function pickNewsInput(input: NewsInput): NewsInput {
    const {
        title,
        excerpt,
        content,
        image_url,
        category,
        author_name,
        calendar_event_id,
    } = input;
    return {
        title,
        excerpt,
        content,
        image_url,
        category,
        author_name,
        calendar_event_id,
    };
}

function findMock(id: number): NewsPost {
    const post = mockNews.find((n) => n.id === id);
    if (!post) throw handleError(mockNotFoundError());
    return post;
}

export function paginateNews(
    posts: readonly (NewsListItem & { content?: string })[],
    page: number,
    pageSize: number
): NewsData {
    const total_count = posts.length;
    const total_pages = Math.max(1, Math.ceil(total_count / pageSize));
    const start = (page - 1) * pageSize;
    const data: NewsListItem[] = posts
        .slice(start, start + pageSize)
        .map(({ content: _content, ...item }) => item);
    const pagination_info: PaginationInfo = {
        count: data.length,
        total_count,
        total_pages,
        current_page: page,
        next_page: page < total_pages ? page + 1 : null,
        prev_page: page > 1 ? page - 1 : null,
        is_first_page: page === 1,
        is_last_page: page >= total_pages,
        is_out_of_range_page: page < 1 || page > total_pages,
    };
    return { data, pagination_info };
}
