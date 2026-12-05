import { useEffect } from 'react';
import { useUserStore } from '@/store/user';

const CHECK_INTERVAL_MS = 60 * 1000;

/**
 * Keeps the session alive: refreshes the access token at half-life and logs
 * out once it has expired and can't be renewed. Checks are local (no request
 * unless a refresh is due), so they run every minute and on tab focus.
 */
export function useTokenMonitor() {
    const hasUser = useUserStore((s) => !!s.user);
    const ensureFreshToken = useUserStore((s) => s.ensureFreshToken);

    useEffect(() => {
        if (!hasUser) return;

        const check = () => void ensureFreshToken();
        const interval = setInterval(check, CHECK_INTERVAL_MS);
        const handleVisibilityChange = () => {
            if (!document.hidden) check();
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            clearInterval(interval);
            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange
            );
        };
    }, [hasUser, ensureFreshToken]);
}
