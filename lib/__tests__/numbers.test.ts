import { describe, expect, it } from 'vitest';
import { formatNumber, formatNumberInput, parseDecimal } from '../numbers';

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

describe('parseDecimal', () => {
    it('accepts a comma or a dot as the decimal separator', () => {
        expect(parseDecimal('22,5')).toBe(22.5);
        expect(parseDecimal('22.5')).toBe(22.5);
        expect(parseDecimal('-0,75')).toBe(-0.75);
        expect(parseDecimal(',5')).toBe(0.5);
    });

    it('accepts integers, surrounding spaces and digit groups', () => {
        expect(parseDecimal('8')).toBe(8);
        expect(parseDecimal(' 9,58 ')).toBe(9.58);
        expect(parseDecimal('12\u00a0500,5')).toBe(12500.5);
    });

    it('keeps a trailing separator while typing', () => {
        expect(parseDecimal('22,')).toBe(22);
    });

    it('rejects empty and malformed input', () => {
        expect(parseDecimal('')).toBeNull();
        expect(parseDecimal('-')).toBeNull();
        expect(parseDecimal(',')).toBeNull();
        expect(parseDecimal('22abc')).toBeNull();
        expect(parseDecimal('1,2,3')).toBeNull();
        expect(parseDecimal('1.2,3')).toBeNull();
        expect(parseDecimal('1e3')).toBeNull();
    });
});

describe('formatNumberInput', () => {
    it('shows a stored value with a comma and no grouping', () => {
        expect(formatNumberInput(22.5)).toBe('22,5');
        expect(formatNumberInput(12500.5)).toBe('12500,5');
        expect(formatNumberInput(8)).toBe('8');
    });
});
