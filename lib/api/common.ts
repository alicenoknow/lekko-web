import axios, { AxiosResponse } from 'axios';
import {
    ValidationErrorDetailsType,
    ApiErrorType,
    ErrorType,
    ValidationErrorType,
    ValidationApiError,
    ApiError,
} from '@/types/errors';
import { logger } from '@/lib/logger';
import { txt } from '@/nls/texts';
import { PaginationInfo } from '@/types/pagination';

export type EmptyResponse = Record<string, never>;

export type AuthConfig = {
    headers: {
        Authorization: string;
    };
};

export function getAuthConfig(token: string): AuthConfig {
    return {
        headers: { Authorization: `Bearer ${token}` },
    };
}

/**
 * Error thrown by API calls (see `installApiInterceptors`). `message` is a
 * Polish, user-facing text.
 */
export class ApiRequestError extends Error {
    constructor(
        message: string,
        readonly status?: number,
        readonly errorType?: string
    ) {
        super(message);
        this.name = 'ApiRequestError';
    }
}

/**
 * User-facing message for an error thrown by an API call. Falls back to
 * `fallback` when the backend gave nothing more specific than "generic".
 */
export function getErrorMessage(error: unknown, fallback: string): string {
    const message =
        typeof error === 'string'
            ? error
            : error instanceof ApiRequestError
              ? error.message
              : null;
    return message && message !== txt.errors.generic ? message : fallback;
}

/**
 * `details` of the 401 the backend answers when the user lacks the role.
 * There is no 403: role failures are `auth_error` like expired sessions.
 */
export const FORBIDDEN_DETAILS = 'user is unauthorized to perform this action';

/** True for the backend's "missing role" error body. */
export function isForbiddenError(data: unknown): boolean {
    if (!isApiError(data) || data.error_type !== ErrorType.AuthError)
        return false;
    const details = String(data.details ?? '');
    return details === FORBIDDEN_DETAILS || /forbidden/i.test(details);
}

// Plain-text `details` the backend sends with some errors.
const DETAIL_MESSAGES: Record<string, string> = {
    'email already registered': txt.errors.emailTaken,
    'invalid or expired verification token':
        txt.errors.invalidVerificationToken,
    'event is already closed': txt.errors.eventClosed,
    'already answered by current user': txt.errors.alreadyAnswered,
    'points already granted': txt.errors.pointsGranted,
    'login or password is invalid': txt.errors.badLogin,
    'session has expired': txt.errors.sessionExpired,
    'auth token is expired': txt.errors.sessionExpired,
    'discipline already exists': txt.errors.disciplineTaken,
    'discipline is assigned to athletes': txt.errors.disciplineInUse,
};

export function handleError(
    data?: ValidationApiError | ApiError | null
): string {
    if (!data) {
        logger.error('Empty error data received from API');
        return txt.errors.generic;
    }
    switch (data.error_type) {
        case ValidationErrorType.ValidationError:
            return handleValidationApiError(data as ValidationApiError);
        case ErrorType.BadRequest:
            return txt.errors.badRequest;
        case ErrorType.LoginError:
            return txt.errors.badLogin;
        case ErrorType.AuthError: {
            if (isForbiddenError(data)) return txt.errors.forbidden;
            return (
                DETAIL_MESSAGES[String(data.details ?? '')] ??
                txt.errors.badAuth
            );
        }
        case ErrorType.NotFound:
        case ErrorType.RouteNotFound:
            return txt.errors.notFound;
        case ErrorType.RateLimit:
            return txt.errors.rateLimit;
        case ErrorType.EmailError:
            return txt.errors.emailSend;
        case ErrorType.InternalServerError:
        default:
            return txt.errors.generic;
    }
}

export function handleValidationApiError(error: ValidationApiError): string {
    logger.error(`Validation error: ${error.error_type}`, error.details);
    if (typeof error.details === 'string') {
        return DETAIL_MESSAGES[error.details] ?? txt.errors.validation;
    }
    for (const errorDetail of error.details ?? []) {
        const known = DETAIL_MESSAGES[errorDetail.details];
        if (known) return known;
        switch (errorDetail.error_type) {
            case ValidationErrorDetailsType.Required:
                return txt.errors.requiredFields;
            case ValidationErrorDetailsType.Email:
                return txt.errors.email;
            case ValidationErrorDetailsType.Min:
                if (errorDetail.path?.includes('password'))
                    return txt.errors.passwordTooShort;
        }
    }
    return txt.errors.validation;
}

/** True for a 404 from the backend, with or without the client interceptor. */
export function isNotFoundResponse(error: unknown): boolean {
    if (error instanceof ApiRequestError) return error.status === 404;
    return axios.isAxiosError(error) && error.response?.status === 404;
}

export function isApiError(error: unknown): error is ApiErrorType {
    return typeof error === 'object' && error !== null && 'error_type' in error;
}

/**
 * Runs an axios request and maps API errors (both 2xx bodies with
 * `error_type` and non-2xx responses) to Polish messages via `handleError()`.
 */
export async function apiRequest<T>(
    request: () => Promise<AxiosResponse<T | ApiErrorType>>
): Promise<T> {
    let res: AxiosResponse<T | ApiErrorType>;
    try {
        res = await request();
    } catch (e) {
        if (axios.isAxiosError(e) && isApiError(e.response?.data))
            throw handleError(e.response.data);
        throw e;
    }
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}

type Page<T> = { data: T[]; pagination_info?: PaginationInfo };

/** Max page size we request when a screen needs every record at once. */
export const ALL_PAGES_PER_PAGE = 100;

/**
 * Fetches pages until the last one. The backend paginates every list
 * (20 per page by default), so a single request silently drops the rest.
 */
export async function fetchAllPages<T>(
    fetchPage: (page: number) => Promise<Page<T>>,
    maxPages = 50
): Promise<T[]> {
    const items: T[] = [];
    let page = 1;
    for (let fetched = 0; fetched < maxPages; fetched++) {
        const res = await fetchPage(page);
        items.push(...(res.data ?? []));
        const info = res.pagination_info;
        if (!info || info.is_last_page || !info.next_page) return items;
        page = info.next_page;
    }
    console.error(
        `fetchAllPages: stopped after ${maxPages} pages, page ${page} and later were not fetched`
    );
    return items;
}
