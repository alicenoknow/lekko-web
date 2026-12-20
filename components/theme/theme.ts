export const THEME_STORAGE_KEY = 'lk-theme';
export const THEME_CHANGE_EVENT = 'lk-theme-change';

export type Theme = 'light' | 'dark';
export type ThemePreference = Theme | 'system';

const CYCLE: ThemePreference[] = ['system', 'light', 'dark'];

/**
 * Runs before first paint (inlined in <head>) so a stored choice never
 * flashes the other theme. Without a stored choice the CSS follows the
 * system preference on its own.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}})()`;

function isTheme(value: string | null): value is Theme {
    return value === 'light' || value === 'dark';
}

/** The visitor's choice; `system` when nothing valid is stored. */
export function storedPreference(): ThemePreference {
    try {
        const value = localStorage.getItem(THEME_STORAGE_KEY);
        return isTheme(value) ? value : 'system';
    } catch {
        return 'system';
    }
}

/** The choice in effect on this page, as set on <html>. */
export function currentPreference(): ThemePreference {
    const value = document.documentElement.getAttribute('data-theme');
    return isTheme(value) ? value : 'system';
}

/** The theme on screen: the choice, else the system preference. */
export function currentTheme(): Theme {
    const chosen = currentPreference();
    if (chosen !== 'system') return chosen;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
}

export function nextPreference(preference: ThemePreference): ThemePreference {
    return CYCLE[(CYCLE.indexOf(preference) + 1) % CYCLE.length]!;
}

function applyToDocument(preference: ThemePreference): void {
    const root = document.documentElement;
    if (preference === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', preference);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function applyPreference(preference: ThemePreference): void {
    applyToDocument(preference);
    try {
        if (preference === 'system') localStorage.removeItem(THEME_STORAGE_KEY);
        else localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
        // Storage can be blocked; the choice then lasts for this page only.
    }
}

/** Calls back when the choice changes here or in another tab. */
export function subscribeToPreference(onChange: () => void): () => void {
    const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === THEME_STORAGE_KEY)
            applyToDocument(storedPreference());
    };
    window.addEventListener(THEME_CHANGE_EVENT, onChange);
    window.addEventListener('storage', onStorage);
    return () => {
        window.removeEventListener(THEME_CHANGE_EVENT, onChange);
        window.removeEventListener('storage', onStorage);
    };
}
