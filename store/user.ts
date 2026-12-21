import { create } from 'zustand';
import { jwtDecode } from 'jwt-decode';
import { User } from '@/types/user';
import { logger } from '@/lib/logger';
import { secureTokenStorage } from '@/lib/security/tokenStorage';
import { logoutUser, refreshAccessToken } from '@/lib/api/auth';
import { ApiRequestError } from '@/lib/api/common';
import { queryClient } from '@/context/QueryProvider';

// Treat the token as expired slightly early to avoid racing the server.
const EXPIRY_MARGIN_MS = 30 * 1000;

interface UserStore {
    user: User | null;
    token: string | null;
    hydrated: boolean;
    tokenExpiry: number | null;
    /** True after the user clicked "log out", false after a forced logout. */
    signedOutByUser: boolean;
    setUserFromToken: (
        accessToken: string,
        refreshToken?: string
    ) => Promise<boolean>;
    setHydrated: () => Promise<void>;
    logout: (options?: { revokeSession?: boolean }) => void;
    /** Rotates the session. Resolves to the new access token, or null. */
    refreshSession: () => Promise<string | null>;
    /** Refreshes at half-life; logs out if the token expired and can't be renewed. */
    ensureFreshToken: () => Promise<void>;
}

// Shared so concurrent callers don't each spend the (single-use) refresh token.
let refreshInFlight: Promise<string | null> | null = null;

export const useUserStore = create<UserStore>((set, get) => ({
    user: null,
    hydrated: false,
    token: null,
    tokenExpiry: null,
    signedOutByUser: false,

    setUserFromToken: async (accessToken: string, refreshToken?: string) => {
        try {
            const payload = jwtDecode<User>(accessToken);

            if (payload.exp && payload.exp * 1000 <= Date.now()) {
                logger.warn('Attempted to set expired token');
                set({ user: null, token: null, tokenExpiry: null });
                return false;
            }

            const stored = await secureTokenStorage.setToken(accessToken);
            if (!stored) {
                logger.error('Failed to securely store token');
                set({ user: null, token: null, tokenExpiry: null });
                return false;
            }

            if (refreshToken) {
                await secureTokenStorage.setRefreshToken(refreshToken);
            }

            const expiry = payload.exp ? payload.exp * 1000 : null;
            set({
                user: payload,
                token: accessToken,
                tokenExpiry: expiry,
                signedOutByUser: false,
            });

            logger.info('User authenticated successfully');
            return true;
        } catch (err) {
            logger.error('Invalid JWT token during hydration', err);
            set({ user: null, token: null, tokenExpiry: null });
            return false;
        }
    },

    setHydrated: async () => {
        const storedToken = await secureTokenStorage.getToken();
        if (storedToken) {
            try {
                const payload = jwtDecode<User>(storedToken);
                const expiry = payload.exp ? payload.exp * 1000 : null;
                set({ user: payload, token: storedToken, tokenExpiry: expiry });
                logger.info('User hydrated from secure storage');
            } catch (err) {
                logger.error('Failed to hydrate user from stored token', err);
                secureTokenStorage.clearToken();
                set({ user: null, token: null, tokenExpiry: null });
            }
        } else if (await secureTokenStorage.getRefreshToken()) {
            // Access token expired while the app was closed — renew it.
            // A rejected refresh token logs out (and clears storage) inside
            // refreshSession; a network failure keeps it for the next load.
            await get().refreshSession();
        }
        set({ hydrated: true });
    },

    logout: ({ revokeSession = false } = {}) => {
        const { token } = get();
        secureTokenStorage.clearToken();
        // Drop cached answers/rankings so the next user doesn't see them.
        queryClient.clear();
        set({
            user: null,
            token: null,
            tokenExpiry: null,
            hydrated: true,
            signedOutByUser: revokeSession,
        });
        if (revokeSession && token) {
            logoutUser(token).catch((error) =>
                logger.error('Failed to revoke session on server', error)
            );
        }
        logger.info('User logged out successfully');
    },

    refreshSession: () => {
        if (refreshInFlight) return refreshInFlight;

        refreshInFlight = (async () => {
            const startToken = get().token;
            const refreshToken = await secureTokenStorage.getRefreshToken();
            if (!refreshToken) {
                logger.warn('No refresh token available for refresh');
                return null;
            }
            try {
                const data = await refreshAccessToken(refreshToken);
                const ok = await get().setUserFromToken(
                    data.access_token,
                    data.refresh_token
                );
                logger.info('Token refreshed successfully');
                return ok ? data.access_token : null;
            } catch (error) {
                // Another tab may have rotated the refresh token first.
                const stored = await secureTokenStorage.getToken();
                if (
                    stored &&
                    stored !== startToken &&
                    (await get().setUserFromToken(stored))
                ) {
                    return stored;
                }
                logger.error('Failed to refresh token', error);
                if (error instanceof ApiRequestError && error.status === 401) {
                    get().logout();
                }
                return null;
            }
        })().finally(() => {
            refreshInFlight = null;
        });

        return refreshInFlight;
    },

    ensureFreshToken: async () => {
        const { token, tokenExpiry } = get();
        if (!token) return;

        const expired =
            !!tokenExpiry && Date.now() >= tokenExpiry - EXPIRY_MARGIN_MS;
        if (!expired && !secureTokenStorage.isTokenAtHalfLife()) return;

        const newToken = await get().refreshSession();
        if (!newToken && expired && get().token === token) {
            logger.warn('Token expired and could not be refreshed');
            get().logout();
        }
    },
}));
