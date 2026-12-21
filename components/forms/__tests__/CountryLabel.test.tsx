import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CountryLabel from '../CountryLabel';

describe('CountryLabel', () => {
    it.each([
        ['ROM', 'Rumunia'],
        ['ZAR', 'Demokratyczna Republika Konga'],
        ['TMP', 'Timor Wschodni'],
        ['GAZ', 'Palestyna'],
    ])('shows the name and flag for a saved legacy code %s', (code, name) => {
        render(<CountryLabel code={code} forceFullName />);
        expect(screen.getByText(name)).toBeTruthy();
        expect(screen.getByRole('img', { name })).toBeTruthy();
    });

    it.each([
        ['COD', 'Demokratyczna Republika Konga'],
        ['ROU', 'Rumunia'],
        ['TLS', 'Timor Wschodni'],
        ['PSE', 'Palestyna'],
        ['SSD', 'Sudan Południowy'],
        ['TCA', 'Turks i Caicos'],
        ['XKX', 'Kosowo'],
    ])('shows a flag for %s', (code, name) => {
        render(<CountryLabel code={code} forceFullName />);
        expect(screen.getByRole('img', { name })).toBeTruthy();
    });
});
