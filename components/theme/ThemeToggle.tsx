'use client';

import { useSyncExternalStore } from 'react';
import { txt } from '@/nls/texts';
import {
    applyPreference,
    currentPreference,
    nextPreference,
    subscribeToPreference,
    type ThemePreference,
} from './theme';

const ICONS: Record<ThemePreference, string> = {
    system: '◐',
    light: '☀',
    dark: '☾',
};

/** Cycles system → light → dark. The server renders `system`. */
export default function ThemeToggle() {
    const preference = useSyncExternalStore(
        subscribeToPreference,
        currentPreference,
        () => 'system' as const
    );
    const next = nextPreference(preference);

    return (
        <button
            type='button'
            onClick={() => applyPreference(next)}
            aria-label={txt.theme.toggle
                .replace('{current}', txt.theme[preference])
                .replace('{next}', txt.theme[next])}
            className='min-h-11 min-w-11 rounded-full border border-fg px-3 text-[13px] whitespace-nowrap text-fg uppercase hover:bg-fg hover:text-nav'
        >
            <span aria-hidden>{ICONS[preference]}</span>{' '}
            <span className='xl:max-2xl:sr-only'>{txt.theme[preference]}</span>
        </button>
    );
}
