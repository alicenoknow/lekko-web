import { afterEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';

// Request shapes sent to the real backend (NEXT_PUBLIC_USE_MOCK_API=false).

/** The API modules read the mock switch at import time. */
async function loadRealApi() {
    vi.stubEnv('NEXT_PUBLIC_USE_MOCK_API', 'false');
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://api.test');
    vi.resetModules();
    return {
        news: await import('../api/news'),
    };
}

const emptyPage = {
    data: [],
    pagination_info: {
        count: 0,
        total_count: 0,
        total_pages: 1,
        current_page: 1,
        next_page: null,
        prev_page: null,
        is_first_page: true,
        is_last_page: true,
        is_out_of_range_page: false,
    },
};

afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.resetModules();
});

describe('news lists', () => {
    it('sends per_page for the public list', async () => {
        const { news } = await loadRealApi();
        const get = vi
            .spyOn(axios, 'get')
            .mockResolvedValue({ data: emptyPage });
        await news.fetchNews(2, 'film');
        expect(get).toHaveBeenCalledWith('https://api.test/api/v1/news', {
            params: {
                page_no: 2,
                per_page: news.NEWS_PAGE_SIZE,
                category: 'film',
            },
        });
    });

    it('sends per_page for the editor list', async () => {
        const { news } = await loadRealApi();
        const get = vi
            .spyOn(axios, 'get')
            .mockResolvedValue({ data: emptyPage });
        await news.fetchAdminNews('t', 3);
        expect(get).toHaveBeenCalledWith(
            'https://api.test/api/v1/admin/news',
            expect.objectContaining({
                params: { page_no: 3, per_page: news.ADMIN_NEWS_PAGE_SIZE },
            })
        );
    });
});
