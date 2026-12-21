import { describe, expect, it } from 'vitest';
import { formatNumber } from '../numbers';

describe('formatNumber', () => {
    it('uses a Polish decimal comma', () => {
        expect(formatNumber(22.5)).toBe('22,5');
        expect(formatNumber(-0.75)).toBe('-0,75');
    });

    it('keeps every decimal digit', () => {
        expect(formatNumber(9.58)).toBe('9,58');
        expect(formatNumber(1.23456)).toBe('1,23456');
    });

    it('shows integers without a fraction', () => {
        expect(formatNumber(8)).toBe('8');
        expect(formatNumber(2026)).toBe('2026');
    });

    it('groups large numbers with a space', () => {
        expect(formatNumber(12500.5).replace(/\s/g, ' ')).toBe('12 500,5');
    });
});
