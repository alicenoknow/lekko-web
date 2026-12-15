import { afterEach, describe, expect, it, vi } from 'vitest';
import axios, { AxiosAdapter, AxiosError, AxiosResponse } from 'axios';
import { installApiInterceptors } from '../api/interceptors';
import { ApiRequestError } from '../api/common';
import { txt } from '@/nls/texts';

function reply(status: number, data: unknown, config: never): AxiosResponse {
    return { status, statusText: '', headers: {}, config, data };
}

// Adapter answering 401 auth_error unless the request carries `goodToken`.
function authAdapter(goodToken: string): AxiosAdapter {
    return async (config) => {
        if (config.headers?.Authorization === `Bearer ${goodToken}`) {
            return reply(200, { ok: true }, config as never);
        }
        const response = reply(
            401,
            { error_type: 'auth_error', details: 'session has expired' },
            config as never
        );
        throw new AxiosError('401', '401', config, null, response);
    };
}

let eject: (() => void) | undefined;
afterEach(() => eject?.());

describe('installApiInterceptors', () => {
    it('refreshes once and retries a 401 with the new token', async () => {
        const refresh = vi.fn().mockResolvedValue('new');
        const onSessionExpired = vi.fn();
        eject = installApiInterceptors({ refresh, onSessionExpired });

        const res = await axios.get('/x', {
            adapter: authAdapter('new'),
            headers: { Authorization: 'Bearer old' },
        });

        expect(res.data).toEqual({ ok: true });
        expect(refresh).toHaveBeenCalledTimes(1);
        expect(onSessionExpired).not.toHaveBeenCalled();
    });

    it('ends the session when refresh fails', async () => {
        const onSessionExpired = vi.fn();
        eject = installApiInterceptors({
            refresh: vi.fn().mockResolvedValue(null),
            onSessionExpired,
        });

        await expect(
            axios.get('/x', {
                adapter: authAdapter('new'),
                headers: { Authorization: 'Bearer old' },
            })
        ).rejects.toEqual(
            new ApiRequestError(txt.errors.sessionExpired, 401, 'auth_error')
        );
        expect(onSessionExpired).toHaveBeenCalledTimes(1);
    });

    it('passes a missing-role 401 through without refreshing', async () => {
        const refresh = vi.fn();
        const onSessionExpired = vi.fn();
        eject = installApiInterceptors({ refresh, onSessionExpired });

        const adapter: AxiosAdapter = async (config) => {
            const response = reply(
                401,
                {
                    error_type: 'auth_error',
                    details: 'user is unauthorized to perform this action',
                },
                config as never
            );
            throw new AxiosError('401', '401', config, null, response);
        };

        await expect(
            axios.get('/users', {
                adapter,
                headers: { Authorization: 'Bearer good' },
            })
        ).rejects.toEqual(
            new ApiRequestError(txt.errors.forbidden, 401, 'auth_error')
        );
        expect(refresh).not.toHaveBeenCalled();
        expect(onSessionExpired).not.toHaveBeenCalled();
    });

    it('does not refresh unauthenticated requests (e.g. login)', async () => {
        const refresh = vi.fn();
        eject = installApiInterceptors({ refresh, onSessionExpired: vi.fn() });

        const adapter: AxiosAdapter = async (config) => {
            const response = reply(
                401,
                { error_type: 'login_error', details: '' },
                config as never
            );
            throw new AxiosError('401', '401', config, null, response);
        };

        await expect(axios.post('/login', {}, { adapter })).rejects.toEqual(
            new ApiRequestError(txt.errors.badLogin, 401, 'login_error')
        );
        expect(refresh).not.toHaveBeenCalled();
    });

    it('reports network failures in Polish', async () => {
        eject = installApiInterceptors({
            refresh: vi.fn(),
            onSessionExpired: vi.fn(),
        });
        const adapter: AxiosAdapter = async (config) => {
            throw new AxiosError('Network Error', 'ERR_NETWORK', config);
        };

        await expect(axios.get('/x', { adapter })).rejects.toEqual(
            new ApiRequestError(txt.errors.network)
        );
    });
});
