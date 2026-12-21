import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import CountryDropdown from '../CountryDropdown';

vi.stubGlobal(
    'ResizeObserver',
    class {
        observe() {}
        unobserve() {}
        disconnect() {}
    }
);

describe('CountryDropdown', () => {
    it('filters countries by typed name and selects one', async () => {
        const onSelect = vi.fn();
        render(<CountryDropdown selected={null} onSelect={onSelect} />);

        await userEvent.type(screen.getByRole('combobox'), 'niem');

        const options = screen.getAllByRole('option');
        expect(options).toHaveLength(1);
        expect(options[0]?.textContent).toContain('Niemcy');

        await userEvent.click(options[0]!);
        expect(onSelect).toHaveBeenCalledWith('DEU');
    });

    it('filters by country code', async () => {
        render(<CountryDropdown selected={null} onSelect={() => {}} />);

        await userEvent.type(screen.getByRole('combobox'), 'ITA');

        expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(
            expect.arrayContaining([expect.stringContaining('Włochy')])
        );
    });

    it('shows the selected country name', () => {
        render(<CountryDropdown selected='POL' onSelect={() => {}} />);
        expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe(
            'Polska'
        );
    });

    it('shows the name of a saved legacy code', () => {
        render(<CountryDropdown selected='ROM' onSelect={() => {}} />);
        expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe(
            'Rumunia'
        );
    });
});
