import { describe, it, expect } from 'vitest';
import {
    formatDate,
    formatDateRange,
    todayIsoDate,
    toLocalDatetimeInputFormat,
} from '../dateUtils';

describe('toLocalDatetimeInputFormat', () => {
    it('returns empty string for null', () => {
        expect(toLocalDatetimeInputFormat(null)).toBe('');
    });

    it('returns empty string for undefined', () => {
        expect(toLocalDatetimeInputFormat(undefined)).toBe('');
    });

    it('returns empty string for empty string', () => {
        expect(toLocalDatetimeInputFormat('')).toBe('');
    });

    it('returns empty string for invalid date', () => {
        expect(toLocalDatetimeInputFormat('not-a-date')).toBe('');
    });

    it('returns datetime-local format string for valid ISO date', () => {
        const result = toLocalDatetimeInputFormat('2024-06-15T10:30:00.000Z');
        expect(result).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    });
});

describe('formatDate', () => {
    it('formats date-only strings without timezone shift', () => {
        expect(formatDate('2027-02-01')).toBe('1 lutego 2027');
    });

    it('formats ISO datetimes in Polish time', () => {
        expect(formatDate('2026-12-31T23:30:00Z')).toBe('1 stycznia 2027');
    });

    it('returns empty string for invalid date', () => {
        expect(formatDate('nope')).toBe('');
    });
});

describe('formatDateRange', () => {
    it('falls back to single date without end', () => {
        expect(formatDateRange('2027-02-20', null)).toBe('20 lutego 2027');
    });

    it('formats a range', () => {
        expect(formatDateRange('2027-02-20', '2027-02-21')).toMatch(
            /^20[–-]21 lutego 2027$/
        );
    });
});

describe('todayIsoDate', () => {
    it('uses Polish timezone', () => {
        expect(todayIsoDate(new Date('2026-12-04T23:30:00Z'))).toBe(
            '2026-12-05'
        );
    });
});
