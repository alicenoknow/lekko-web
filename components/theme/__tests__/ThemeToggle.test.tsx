import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import ThemeToggle from '../ThemeToggle';
import { applyPreference, THEME_STORAGE_KEY } from '../theme';

afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
});

describe('ThemeToggle', () => {
    it('cycles system → light → dark → system on click', async () => {
        const user = userEvent.setup();
        render(<ThemeToggle />);
        const button = screen.getByRole('button');

        expect(button.getAttribute('aria-label')).toBe(
            'Motyw: Systemowy. Zmień na: Jasny'
        );
        expect(button.textContent).toContain('Systemowy');

        await user.click(button);
        expect(button.getAttribute('aria-label')).toBe(
            'Motyw: Jasny. Zmień na: Ciemny'
        );
        expect(document.documentElement.getAttribute('data-theme')).toBe(
            'light'
        );

        await user.click(button);
        expect(button.getAttribute('aria-label')).toBe(
            'Motyw: Ciemny. Zmień na: Systemowy'
        );
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

        await user.click(button);
        expect(button.textContent).toContain('Systemowy');
        expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    });

    it('shows the choice set by the head script', () => {
        document.documentElement.setAttribute('data-theme', 'dark');
        render(<ThemeToggle />);
        expect(screen.getByRole('button').textContent).toContain('Ciemny');
    });

    it('updates when another toggle changes the theme', () => {
        render(<ThemeToggle />);
        act(() => applyPreference('light'));
        expect(screen.getByRole('button').textContent).toContain('Jasny');
    });
});
