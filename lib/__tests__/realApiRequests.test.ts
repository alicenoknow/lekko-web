import { afterEach, describe, expect, it, vi } from 'vitest';
import axios, { AxiosError, AxiosHeaders } from 'axios';
import { txt } from '@/nls/texts';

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

    const auth = { headers: { Authorization: 'Bearer t' } };

    function badRequest(path: string[], details: string) {
        return new AxiosError('Request failed', '400', undefined, undefined, {
            status: 400,
            statusText: '',
            data: {
                error_type: 'validation_error',
                details: [{ error_type: 'validation_error', details, path }],
            },
            headers: {},
            config: { headers: new AxiosHeaders() },
        });
    }

    it('creates a discipline with name and type', async () => {
        const { disciplines } = await loadRealApi();
        const created = { id: 12, name: 'Skok o tyczce', type: 'jump' };
        const post = vi
            .spyOn(axios, 'post')
            .mockResolvedValue({ data: created });
        await expect(
            disciplines.createDiscipline(
                { name: 'Skok o tyczce', type: 'jump' },
                't'
            )
        ).resolves.toEqual(created);
        expect(post).toHaveBeenCalledWith(
            'https://api.test/api/v1/disciplines',
            { name: 'Skok o tyczce', type: 'jump' },
            auth
        );
    });

    it('replaces a discipline by id', async () => {
        const { disciplines } = await loadRealApi();
        const updated = { id: 3, name: '400m ppł', type: 'sprint' };
        const put = vi.spyOn(axios, 'put').mockResolvedValue({ data: updated });
        await expect(
            disciplines.updateDiscipline(
                3,
                { name: '400m ppł', type: 'sprint' },
                't'
            )
        ).resolves.toEqual(updated);
        expect(put).toHaveBeenCalledWith(
            'https://api.test/api/v1/disciplines/3',
            { name: '400m ppł', type: 'sprint' },
            auth
        );
    });

    it('deletes a discipline by id', async () => {
        const { disciplines } = await loadRealApi();
        const del = vi.spyOn(axios, 'delete').mockResolvedValue({ data: {} });
        await expect(disciplines.deleteDiscipline(3, 't')).resolves.toEqual({});
        expect(del).toHaveBeenCalledWith(
            'https://api.test/api/v1/disciplines/3',
            auth
        );
    });

    it('explains a duplicate name in Polish', async () => {
        const { disciplines } = await loadRealApi();
        vi.spyOn(axios, 'post').mockRejectedValue(
            badRequest(['name'], 'discipline already exists')
        );
        await expect(
            disciplines.createDiscipline({ name: '100M', type: 'sprint' }, 't')
        ).rejects.toBe('Dyscyplina o tej nazwie już istnieje');
    });

    it('explains why a discipline in use cannot be deleted', async () => {
        const { disciplines } = await loadRealApi();
        vi.spyOn(axios, 'delete').mockRejectedValue(
            badRequest(['athletes'], 'discipline is assigned to athletes')
        );
        await expect(disciplines.deleteDiscipline(1, 't')).rejects.toBe(
            txt.errors.disciplineInUse
        );
    });
});
