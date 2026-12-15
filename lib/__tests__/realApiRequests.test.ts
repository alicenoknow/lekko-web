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
        calendar: await import('../api/calendar'),
        broadcasts: await import('../api/broadcasts'),
        disciplines: await import('../api/disciplines'),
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

describe('calendar and broadcasts', () => {
    it('reads one event by slug, with its broadcasts', async () => {
        const { calendar } = await loadRealApi();
        const event = { id: 4, slug: 'mityng-2027', broadcasts: [] };
        const get = vi.spyOn(axios, 'get').mockResolvedValue({ data: event });
        await expect(
            calendar.fetchCalendarEventById('mityng-2027')
        ).resolves.toEqual(event);
        expect(get).toHaveBeenCalledWith(
            'https://api.test/api/v1/calendar/mityng-2027'
        );
    });

    it('filters broadcasts by event and Polish dates', async () => {
        const { broadcasts } = await loadRealApi();
        const get = vi
            .spyOn(axios, 'get')
            .mockResolvedValue({ data: { data: [] } });
        await broadcasts.fetchBroadcasts({
            from: '2027-02-01',
            to: '2027-02-07',
            calendar_event_id: 4,
        });
        expect(get).toHaveBeenCalledWith('https://api.test/api/v1/broadcasts', {
            params: {
                from: '2027-02-01',
                to: '2027-02-07',
                calendar_event_id: 4,
            },
        });
    });
});

describe('disciplines', () => {
    it('walks every page instead of asking for more than 100', async () => {
        const { disciplines } = await loadRealApi();
        const page = (n: number, last: boolean) => ({
            data: {
                data: [{ id: n, name: `d${n}`, type: 'x' }],
                pagination_info: {
                    ...emptyPage.pagination_info,
                    current_page: n,
                    next_page: last ? null : n + 1,
                    is_last_page: last,
                },
            },
        });
        const get = vi
            .spyOn(axios, 'get')
            .mockResolvedValueOnce(page(1, false))
            .mockResolvedValueOnce(page(2, true));
        const { data } = await disciplines.fetchDisciplines('t');
        expect(data.map((d) => d.id)).toEqual([1, 2]);
        expect(get).toHaveBeenLastCalledWith(
            'https://api.test/api/v1/disciplines',
            expect.objectContaining({
                params: expect.objectContaining({ page_no: 2, per_page: 100 }),
            })
        );
    });
});
