import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PrivateContent } from '../PrivateContent';
import { useUserStore } from '@/store/user';

const replace = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace, push: vi.fn() }),
}));

vi.mock('@/lib/api/auth', () => ({
    logoutUser: vi.fn().mockResolvedValue({}),
    refreshAccessToken: vi.fn(),
}));

function renderAccountPage() {
    render(
        <PrivateContent redirect>
            <p>Konto użytkownika</p>
        </PrivateContent>
    );
    expect(screen.getByText('Konto użytkownika')).toBeTruthy();
}

describe('PrivateContent redirect after logout', () => {
    beforeEach(() => {
        replace.mockClear();
        window.history.pushState({}, '', '/konto');
        useUserStore.setState({
            hydrated: true,
            token: 'access-token',
            user: { id: 7, username: 'kasia', roles: ['user'] } as never,
            signedOutByUser: false,
        });
    });

    it('goes to the plain login page after the user logs out', () => {
        renderAccountPage();

        act(() => useUserStore.getState().logout({ revokeSession: true }));

        expect(replace).toHaveBeenLastCalledWith('/user/login');
    });

    it('keeps the return path when the session is ended for the user', () => {
        renderAccountPage();

        act(() => useUserStore.getState().logout());

        expect(replace).toHaveBeenLastCalledWith('/user/login?next=%2Fkonto');
    });

    it('keeps the return path for a signed-out visitor', () => {
        useUserStore.setState({ user: null, token: null });
        window.history.pushState({}, '', '/typer?tab=open');

        render(
            <PrivateContent redirect>
                <p>Typer</p>
            </PrivateContent>
        );

        expect(replace).toHaveBeenLastCalledWith(
            '/user/login?next=%2Ftyper%3Ftab%3Dopen'
        );
    });
});
