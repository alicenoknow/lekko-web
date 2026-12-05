'use client';

import { useEffect } from 'react';
import { useUserStore } from '@/store/user';
import { useTokenMonitor } from '@/hooks/useTokenMonitor';
import { installApiInterceptors } from '@/lib/api/interceptors';

export const HydrateUser = () => {
    const setHydrated = useUserStore((s) => s.setHydrated);

    useTokenMonitor();

    useEffect(
        () =>
            installApiInterceptors({
                refresh: () => useUserStore.getState().refreshSession(),
                onSessionExpired: () => {
                    // PrivateContent redirects to the login page.
                    if (useUserStore.getState().token) {
                        useUserStore.getState().logout();
                    }
                },
            }),
        []
    );

    useEffect(() => {
        setHydrated();
    }, [setHydrated]);

    return null;
};
