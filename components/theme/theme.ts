export const THEME_STORAGE_KEY = 'lk-theme';

export type Theme = 'light' | 'dark';

/**
 * Runs before first paint (inlined in <head>) so a stored choice never
 * flashes the other theme. Without a stored choice the CSS follows the
 * system preference on its own.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}})()`;

/** The theme on screen: the stored choice, else the system preference. */
export function currentTheme(): Theme {
    const chosen = document.documentElement.getAttribute('data-theme');
    if (chosen === 'light' || chosen === 'dark') return chosen;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
}

export function applyTheme(theme: Theme): void {
    document.documentElement.setAttribute('data-theme', theme);
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Storage can be blocked; the choice then lasts for this page only.
    }
}
