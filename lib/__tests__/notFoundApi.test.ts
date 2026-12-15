import { afterEach, describe, expect, it, vi } from 'vitest';
import axios, { AxiosError, AxiosHeaders } from 'axios';

function notFoundAxiosError(): AxiosError {
    const config = { headers: new AxiosHeaders() };
    return new AxiosError('Not Found', 'ERR_BAD_REQUEST', config, null, {
        status: 404,
        statusText: 'Not Found',
        headers: {},
        config,
        data: { error_type: 'not_found', details: 'not found' },
    });
}

/** The API modules read the mock switch at import time. */
async function loadRealApi() {
    vi.stubEnv('NEXT_PUBLIC_USE_MOCK_API', 'false');
    vi.resetModules();
    return {
        news: await import('../api/news'),
        venues: await import('../api/venues'),
        common: await import('../api/common'),
    };
}

afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.resetModules();
});

describe('detail readers against the real API', () => {
    it('maps a backend 404 to NewsNotFoundError', async () => {
        const { news } = await loadRealApi();
        vi.spyOn(axios, 'get').mockRejectedValue(notFoundAxiosError());
        await expect(news.fetchNewsBySlug('brak')).rejects.toMatchObject({
            name: 'NewsNotFoundError',
        });
    });

    it('maps an intercepted 404 to NewsNotFoundError', async () => {
        const { news, common } = await loadRealApi();
        vi.spyOn(axios, 'get').mockRejectedValue(
            new common.ApiRequestError('Nie znaleziono', 404, 'not_found')
        );
        await expect(news.fetchNewsBySlug('brak')).rejects.toMatchObject({
            name: 'NewsNotFoundError',
        });
    });

    it('maps a backend 404 to VenueNotFoundError', async () => {
        const { venues } = await loadRealApi();
        vi.spyOn(axios, 'get').mockRejectedValue(notFoundAxiosError());
        await expect(venues.fetchVenueBySlug('brak')).rejects.toMatchObject({
            name: 'VenueNotFoundError',
        });
    });

    it('keeps other failures as they are', async () => {
        const { news } = await loadRealApi();
        vi.spyOn(axios, 'get').mockRejectedValue(new Error('boom'));
        await expect(news.fetchNewsBySlug('x')).rejects.toThrow('boom');
    });
});
