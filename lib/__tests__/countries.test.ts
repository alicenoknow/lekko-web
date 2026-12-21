import { describe, expect, it } from 'vitest';
import {
    athleticsFlagCode,
    COUNTRIES,
    countryFlagCode,
    countryName,
    filterCountryCodes,
} from '../countries';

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

describe('country codes', () => {
    it.each([
        ['COD', 'Demokratyczna Republika Konga'],
        ['ROU', 'Rumunia'],
        ['TLS', 'Timor Wschodni'],
        ['PSE', 'Palestyna'],
        ['SSD', 'Sudan Południowy'],
        ['TCA', 'Turks i Caicos'],
        ['XKX', 'Kosowo'],
    ])('lists %s as selectable', (code, name) => {
        expect(filterCountryCodes('')).toContain(code);
        expect(countryName(code)).toBe(name);
    });

    it.each([
        ['ROM', 'ROU', 'Rumunia'],
        ['ZAR', 'COD', 'Demokratyczna Republika Konga'],
        ['TMP', 'TLS', 'Timor Wschodni'],
        ['GAZ', 'PSE', 'Palestyna'],
    ])('hides legacy %s but resolves it to %s', (legacy, current, name) => {
        expect(filterCountryCodes('')).not.toContain(legacy);
        expect(countryName(legacy)).toBe(name);
        expect(countryFlagCode(legacy)).toBe(current);
    });

    it.each(['BLX', 'EUN', 'ETF', 'ANT'])('drops defunct %s', (code) => {
        expect(filterCountryCodes('')).not.toContain(code);
        expect(countryName(code)).toBe(code);
    });

    it('maps Kosovo to the flag library code', () => {
        expect(countryFlagCode('XKX')).toBe('XK');
    });

    it('keeps ANT as the World Athletics code for Antigua', () => {
        expect(athleticsFlagCode('ANT')).toBe('ATG');
        expect(COUNTRIES[athleticsFlagCode('ANT')]).toBe('Antigua i Barbuda');
    });

    it('finds new and renamed countries by Polish name', () => {
        expect(filterCountryCodes('rumu')).toEqual(['ROU']);
        expect(filterCountryCodes('kosowo')).toEqual(['XKX']);
        expect(filterCountryCodes('palestyna')).toEqual(['PSE']);
    });
});
