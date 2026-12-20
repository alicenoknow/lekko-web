import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import NavBar from '../NavBar';
import { txt } from '@/nls/texts';

const pathname = vi.hoisted(() => ({ current: '/aktualnosci' }));

vi.mock('next/navigation', () => ({
    usePathname: () => pathname.current,
    useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

function renderOpenMenu() {
    render(
        <>
            <NavBar />
            <main>
                <p>Treść strony</p>
            </main>
        </>
    );
    const toggle = screen.getByRole('button', { name: txt.nav.menu });
    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    return toggle;
}

describe('NavBar mobile menu', () => {
    beforeEach(() => {
        pathname.current = '/aktualnosci';
    });

    it('toggles with the menu button', () => {
        const toggle = renderOpenMenu();
        fireEvent.click(toggle);
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
    });

    it('closes on a tap outside the navigation', () => {
        const toggle = renderOpenMenu();
        fireEvent.pointerDown(screen.getByText('Treść strony'));
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
    });

    it('stays open on a tap inside the menu', () => {
        const toggle = renderOpenMenu();
        fireEvent.pointerDown(document.getElementById('nav-menu')!);
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
    });

    it('closes on Escape and returns focus to the menu button', async () => {
        const toggle = renderOpenMenu();
        screen.getByRole('link', { name: txt.calendar.title }).focus();
        await userEvent.keyboard('{Escape}');
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        expect(document.activeElement).toBe(toggle);
    });

    it('closes when a link to the current page is tapped', () => {
        const toggle = renderOpenMenu();
        const current = screen.getByRole('link', { name: txt.news.title });
        current.addEventListener('click', (e) => e.preventDefault());
        fireEvent.click(current);
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
    });
});
