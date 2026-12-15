'use client';

import { txt } from '@/nls/texts';
import { applyTheme, currentTheme } from './theme';

/**
 * Both labels are in the markup and CSS shows the one for the other theme,
 * so the server render never has to know which theme is active.
 */
export default function ThemeToggle() {
    return (
        <button
            type='button'
            onClick={() =>
                applyTheme(currentTheme() === 'dark' ? 'light' : 'dark')
            }
            aria-label={txt.theme.toggle}
            className='min-h-11 min-w-11 rounded-full border border-fg px-3 text-[13px] whitespace-nowrap text-fg uppercase hover:bg-fg hover:text-nav'
        >
            <span className='dark:hidden'>
                <span aria-hidden>☾</span>{' '}
                <span className='xl:max-2xl:sr-only'>{txt.theme.dark}</span>
            </span>
            <span className='hidden dark:inline'>
                <span aria-hidden>☀</span>{' '}
                <span className='xl:max-2xl:sr-only'>{txt.theme.light}</span>
            </span>
        </button>
    );
}
