import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginPage from '../page';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { txt } from '@/nls/texts';
import { useUserStore } from '@/store/user';
import { loginUser } from '@/lib/api/auth';

const replace = vi.hoisted(() => vi.fn());
const search = vi.hoisted(() => ({ value: '' }));

vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace, push: vi.fn() }),
    useSearchParams: () => new URLSearchParams(search.value),
}));

vi.mock('@/lib/api/auth', () => ({
    loginUser: vi.fn(),
    logoutUser: vi.fn().mockResolvedValue({}),
    refreshAccessToken: vi.fn(),
}));

function jwt(roles: string[]) {
    const encode = (value: object) =>
        btoa(JSON.stringify(value))
            .replace(/=+$/, '')
            .replace(/\+/g, '-')
            .replace(/\//g, '_');
    const exp = Math.floor(Date.now() / 1000) + 3600;
    return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ sub: 7, username: 'kasia', roles, exp })}.signature`;
}

async function logInAs(roles: string[]) {
    vi.mocked(loginUser).mockResolvedValue({
        access_token: jwt(roles),
        refresh_token: 'refresh-token',
        expires_in: 3600,
    });

    render(
        <QueryClientProvider client={new QueryClient()}>
            <LoginPage />
        </QueryClientProvider>
    );
    fireEvent.change(document.getElementById('email')!, {
        target: { value: 'kasia@example.pl' },
    });
    fireEvent.change(document.getElementById('password')!, {
        target: { value: 'tajnehaslo1' },
    });
    fireEvent.click(screen.getByRole('button', { name: txt.forms.login }));
    await waitFor(() => expect(replace).toHaveBeenCalled());
}

describe('LoginPage redirect after login', () => {
    beforeEach(() => {
        replace.mockClear();
        search.value = '';
        useUserStore.setState({ hydrated: true, user: null, token: null });
    });

    it('sends an editor-only account to the admin panel', async () => {
        await logInAs(['editor']);

        expect(replace).toHaveBeenCalledWith('/admin');
        expect(replace).not.toHaveBeenCalledWith('/typer');
    });

    it.each([['user'], ['organizer'], ['admin'], ['editor', 'user']])(
        'sends a %s account to the typer',
        async (...roles) => {
            await logInAs(roles);

            expect(replace).toHaveBeenCalledWith('/typer');
            expect(replace).not.toHaveBeenCalledWith('/admin');
        }
    );

    it('keeps an explicit next path for an editor-only account', async () => {
        search.value = 'next=%2Fadmin%2Fnews';
        await logInAs(['editor']);

        expect(replace).toHaveBeenCalledWith('/admin/news');
        expect(replace).not.toHaveBeenCalledWith('/admin');
    });
});
