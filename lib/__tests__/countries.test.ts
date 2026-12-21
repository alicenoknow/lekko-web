import { describe, expect, it } from 'vitest';
import { COUNTRIES, filterCountryCodes } from '../countries';

describe('filterCountryCodes', () => {
    it('returns every country for an empty query', () => {
        expect(filterCountryCodes('  ')).toEqual(Object.keys(COUNTRIES));
    });

    it('matches the Polish name case-insensitively', () => {
        const codes = filterCountryCodes('pol');
        expect(codes).toContain('POL');
        expect(codes).toContain('PYF');
        expect(codes).not.toContain('DEU');
    });

    it('matches the country code', () => {
        expect(filterCountryCodes('deu')).toEqual(['DEU']);
    });

    it('ignores Polish diacritics', () => {
        expect(filterCountryCodes('wlochy')).toEqual(['ITA']);
        expect(filterCountryCodes('Włochy')).toEqual(['ITA']);
    });

    it('returns nothing when no country matches', () => {
        expect(filterCountryCodes('xyzxyz')).toEqual([]);
    });
});
