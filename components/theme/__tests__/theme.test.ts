import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    applyPreference,
    currentPreference,
    currentTheme,
    nextPreference,
    storedPreference,
    subscribeToPreference,
    THEME_INIT_SCRIPT,
    THEME_STORAGE_KEY,
} from '../theme';

const root = document.documentElement;

function mockSystemDark(dark: boolean) {
    vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => ({
            matches: dark && query === '(prefers-color-scheme: dark)',
        }))
    );
}

afterEach(() => {
    localStorage.clear();
    root.removeAttribute('data-theme');
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe('storedPreference', () => {
    it('returns the stored choice', () => {
        localStorage.setItem(THEME_STORAGE_KEY, 'dark');
        expect(storedPreference()).toBe('dark');
    });

    it('falls back to system when nothing or garbage is stored', () => {
        expect(storedPreference()).toBe('system');
        localStorage.setItem(THEME_STORAGE_KEY, 'sepia');
        expect(storedPreference()).toBe('system');
    });

    it('falls back to system when storage is blocked', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('SecurityError');
        });
        expect(storedPreference()).toBe('system');
    });
});

describe('THEME_INIT_SCRIPT', () => {
    it('sets data-theme from storage before paint', () => {
        localStorage.setItem(THEME_STORAGE_KEY, 'light');
        new Function(THEME_INIT_SCRIPT)();
        expect(root.getAttribute('data-theme')).toBe('light');
    });

    it('leaves data-theme unset without a stored choice', () => {
        new Function(THEME_INIT_SCRIPT)();
        expect(root.hasAttribute('data-theme')).toBe(false);
        expect(currentPreference()).toBe('system');
    });
});

describe('currentTheme', () => {
    it('follows the system preference when the choice is system', () => {
        mockSystemDark(true);
        expect(currentTheme()).toBe('dark');
        mockSystemDark(false);
        expect(currentTheme()).toBe('light');
    });

    it('prefers an explicit choice over the system', () => {
        mockSystemDark(true);
        applyPreference('light');
        expect(currentTheme()).toBe('light');
    });
});

describe('toggle cycle', () => {
    it('goes system → light → dark → system', () => {
        expect(nextPreference('system')).toBe('light');
        expect(nextPreference('light')).toBe('dark');
        expect(nextPreference('dark')).toBe('system');
    });

    it('stores light and dark and clears storage for system', () => {
        applyPreference('dark');
        expect(root.getAttribute('data-theme')).toBe('dark');
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

        applyPreference('system');
        expect(root.hasAttribute('data-theme')).toBe(false);
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    });

    it('still applies the choice when storage is blocked', () => {
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('QuotaExceededError');
        });
        applyPreference('dark');
        expect(currentPreference()).toBe('dark');
    });
});

describe('subscribeToPreference', () => {
    it('notifies on changes and stops after unsubscribe', () => {
        const onChange = vi.fn();
        const unsubscribe = subscribeToPreference(onChange);
        applyPreference('light');
        expect(onChange).toHaveBeenCalledTimes(1);
        unsubscribe();
        applyPreference('dark');
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('picks up a choice made in another tab', () => {
        const onChange = vi.fn();
        const unsubscribe = subscribeToPreference(onChange);
        localStorage.setItem(THEME_STORAGE_KEY, 'dark');
        window.dispatchEvent(
            new StorageEvent('storage', { key: THEME_STORAGE_KEY })
        );
        expect(currentPreference()).toBe('dark');
        expect(onChange).toHaveBeenCalled();

        window.dispatchEvent(new StorageEvent('storage', { key: 'other' }));
        expect(onChange).toHaveBeenCalledTimes(1);
        unsubscribe();
    });
});
