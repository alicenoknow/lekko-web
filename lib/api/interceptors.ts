import axios, { InternalAxiosRequestConfig } from 'axios';
import {
    ApiRequestError,
    handleError,
    isApiError,
    isForbiddenError,
} from './common';
import { ErrorType } from '@/types/errors';
import { txt } from '@/nls/texts';
import { logger } from '@/lib/logger';

type RetriableConfig = InternalAxiosRequestConfig & { _authRetried?: boolean };

interface AuthHandlers {
    /** Refreshes the session; resolves to the new access token or null. */
    refresh: () => Promise<string | null>;
    /** Called when the session can't be recovered. */
    onSessionExpired: () => void;
}

/**
 * The backend reports every error with a non-2xx status, so axios rejects
 * before API helpers can inspect the body. This interceptor:
 *  - on 401 `auth_error` for an authenticated request, refreshes the session
 *    once and retries; if that fails, ends the session. A 401 for a missing
 *    role (the backend has no 403) is passed through: refreshing can't fix it,
 *    and the user stays logged in,
 *  - turns every failure into an `ApiRequestError` with a Polish message.
 */
export function installApiInterceptors({
    refresh,
    onSessionExpired,
}: AuthHandlers): () => void {
    const id = axios.interceptors.response.use(undefined, async (error) => {
        if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error;

        const { response } = error;
        if (!response) {
            throw new ApiRequestError(txt.errors.network);
        }

        const data: unknown = response.data;
        const config = error.config as RetriableConfig | undefined;
        const isAuthenticatedRequest = !!config?.headers?.Authorization;

        if (
            response.status === 401 &&
            isApiError(data) &&
            data.error_type === ErrorType.AuthError &&
            !isForbiddenError(data) &&
            isAuthenticatedRequest &&
            config &&
            !config._authRetried
        ) {
            config._authRetried = true;
            const newToken = await refresh();
            if (newToken) {
                config.headers.Authorization = `Bearer ${newToken}`;
                return axios.request(config);
            }
            logger.warn('Session could not be refreshed, logging out');
            onSessionExpired();
            throw new ApiRequestError(
                txt.errors.sessionExpired,
                response.status,
                data.error_type
            );
        }

        if (isApiError(data)) {
            throw new ApiRequestError(
                handleError(data),
                response.status,
                data.error_type
            );
        }
        throw new ApiRequestError(txt.errors.generic, response.status);
    });

    return () => axios.interceptors.response.eject(id);
}
