import { describe, it, expect } from 'vitest';
import { ApiRequestError, getErrorMessage, handleError } from '../api/common';
import { ErrorType, ValidationErrorType } from '@/types/errors';
import { txt } from '@/nls/texts';

describe('handleError', () => {
    it('maps plain-text validation details', () => {
        expect(
            handleError({
                error_type: ValidationErrorType.ValidationError,
                details: 'email already registered',
            })
        ).toBe(txt.errors.emailTaken);
    });

    it('maps field-level typer rule violations', () => {
        expect(
            handleError({
                error_type: ValidationErrorType.ValidationError,
                details: [
                    {
                        error_type: 'validation_error',
                        details: 'event is already closed',
                        path: ['question_id'],
                    },
                ],
            } as never)
        ).toBe(txt.errors.eventClosed);
    });

    it('maps discipline rule violations', () => {
        const violation = (path: string, details: string) =>
            handleError({
                error_type: ValidationErrorType.ValidationError,
                details: [
                    { error_type: 'validation_error', details, path: [path] },
                ],
            } as never);
        expect(violation('name', 'discipline already exists')).toBe(
            'Dyscyplina o tej nazwie już istnieje'
        );
        expect(
            violation('athletes', 'discipline is assigned to athletes')
        ).toBe('Nie można usunąć — dyscyplina jest przypisana do zawodników');
    });

    it('maps a too-short password', () => {
        expect(
            handleError({
                error_type: ValidationErrorType.ValidationError,
                details: [
                    { error_type: 'min', details: '', path: ['password'] },
                ],
            } as never)
        ).toBe(txt.errors.passwordTooShort);
    });

    it('maps login, forbidden, rate limit and not found errors', () => {
        expect(
            handleError({ error_type: ErrorType.LoginError, details: '' })
        ).toBe(txt.errors.badLogin);
        expect(
            handleError({
                error_type: ErrorType.AuthError,
                details: 'action forbidden',
            })
        ).toBe(txt.errors.forbidden);
        expect(
            handleError({ error_type: ErrorType.RateLimit, details: '' })
        ).toBe(txt.errors.rateLimit);
        expect(
            handleError({ error_type: ErrorType.NotFound, details: '' })
        ).toBe(txt.errors.notFound);
    });
});

describe('getErrorMessage', () => {
    it('prefers a specific API message over the fallback', () => {
        const error = new ApiRequestError(txt.errors.eventClosed, 400);
        expect(getErrorMessage(error, 'fallback')).toBe(txt.errors.eventClosed);
    });

    it('uses the fallback for generic or unknown errors', () => {
        expect(
            getErrorMessage(new ApiRequestError(txt.errors.generic), 'fallback')
        ).toBe('fallback');
        expect(getErrorMessage(new Error('boom'), 'fallback')).toBe('fallback');
    });
});
