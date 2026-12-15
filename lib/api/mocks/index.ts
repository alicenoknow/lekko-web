import {
    ApiError,
    ErrorType,
    ValidationApiError,
    ValidationErrorDetailsType,
    ValidationErrorType,
} from '@/types/errors';

// Backend (filipio/athletics-backend) has no news/calendar endpoints yet.
// Set NEXT_PUBLIC_USE_MOCK_API=false once they exist to hit the real API.
// Mock writes live in memory and are lost on page reload. The server keeps its
// own copy, so server-rendered public pages show the seed data only.
export const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API !== 'false';

export function mockDelay<T>(value: T, ms = 300): Promise<T> {
    return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export function mockValidationError(
    field: string,
    error_type: ValidationErrorDetailsType
): ValidationApiError {
    return {
        error_type: ValidationErrorType.ValidationError,
        details: [{ error_type, details: field, path: [field] }],
    };
}

export function mockNotFoundError(): ApiError {
    return { error_type: ErrorType.BadRequest, details: 'not found' };
}

export function nextId(items: readonly { id: number }[]): number {
    return items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
}
