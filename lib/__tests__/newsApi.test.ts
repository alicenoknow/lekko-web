import { describe, it, expect } from 'vitest';
import {
    fetchNewsBySlug,
    NEWS_PAGE_SIZE,
    NewsNotFoundError,
    paginateMockNews,
} from '../api/news';
import { mockNews as allMockNews } from '../api/mocks/news';

const mockNews = allMockNews.filter((n) => n.status === 'published');

describe('paginateMockNews', () => {
    it('returns the first page without content', () => {
        const { data, pagination_info } = paginateMockNews(1);
        expect(data).toHaveLength(Math.min(NEWS_PAGE_SIZE, mockNews.length));
        expect(data[0]).not.toHaveProperty('content');
        expect(pagination_info.is_first_page).toBe(true);
        expect(pagination_info.prev_page).toBeNull();
        expect(pagination_info.is_out_of_range_page).toBe(false);
    });

    it('marks the last page', () => {
        const last = Math.ceil(mockNews.length / NEWS_PAGE_SIZE);
        const { pagination_info } = paginateMockNews(last);
        expect(pagination_info.is_last_page).toBe(true);
        expect(pagination_info.next_page).toBeNull();
    });

    it('flags pages past the end as out of range', () => {
        const { data, pagination_info } = paginateMockNews(99);
        expect(data).toEqual([]);
        expect(pagination_info.is_out_of_range_page).toBe(true);
    });
});

describe('fetchNewsBySlug (mock)', () => {
    it('returns the post with content', async () => {
        const post = await fetchNewsBySlug(mockNews[0]!.slug);
        expect(post.content).toBe(mockNews[0]!.content);
    });

    it('throws NewsNotFoundError for an unknown slug', async () => {
        await expect(fetchNewsBySlug('nie-ma-takiego')).rejects.toBeInstanceOf(
            NewsNotFoundError
        );
    });
});
