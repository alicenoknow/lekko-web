import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TyperLayout from '../layout';
import { txt } from '@/nls/texts';
import { useUserStore } from '@/store/user';

const replace = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace, push: vi.fn() }),
}));

vi.mock('@/lib/api/auth', () => ({
    logoutUser: vi.fn().mockResolvedValue({}),
    refreshAccessToken: vi.fn(),
}));

function signIn(roles: string[]) {
    useUserStore.setState({
        hydrated: true,
        token: 'access-token',
        user: { sub: 7, username: 'kasia', roles, exp: 0 },
    });
}

function renderTyper() {
    render(
        <TyperLayout>
            <p>Lista wydarzeń</p>
        </TyperLayout>
    );
}

describe('TyperLayout role gate', () => {
    beforeEach(() => {
        replace.mockClear();
        window.history.pushState({}, '', '/typer');
    });

    it('shows a message instead of the typer to an editor-only account', () => {
        signIn(['editor']);
        renderTyper();

        expect(screen.getByText(txt.typerPage.noAccess)).toBeTruthy();
        expect(screen.queryByText('Lista wydarzeń')).toBeNull();
    });

    it.each([['user'], ['organizer'], ['admin'], ['editor', 'user']])(
        'shows the typer to a %s account',
        (...roles) => {
            signIn(roles);
            renderTyper();

            expect(screen.getByText('Lista wydarzeń')).toBeTruthy();
            expect(screen.queryByText(txt.typerPage.noAccess)).toBeNull();
        }
    );

    it('still sends a signed-out visitor to the login page', () => {
        useUserStore.setState({ hydrated: true, token: null, user: null });
        renderTyper();

        expect(replace).toHaveBeenLastCalledWith('/user/login?next=%2Ftyper');
        expect(screen.queryByText('Lista wydarzeń')).toBeNull();
    });
});
