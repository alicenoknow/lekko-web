import { useEffect, useState } from 'react';

// setTimeout overflows above ~24.8 days; longer waits are re-armed.
const MAX_TIMEOUT = 2 ** 31 - 1;

/**
 * Returns whether `date` is in the past, and flips to true at that moment
 * without needing a re-render from elsewhere.
 */
export function useIsPast(date: string | Date | null | undefined): boolean {
    const time = date ? new Date(date).getTime() : NaN;
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!Number.isFinite(time)) return;
        const remaining = time - Date.now();
        if (remaining <= 0) {
            // No-op once state already reflects the past, avoiding a loop.
            setNow((prev) => (prev >= time ? prev : Date.now()));
            return;
        }
        const timer = setTimeout(
            () => setNow(Date.now()),
            Math.min(remaining + 50, MAX_TIMEOUT)
        );
        return () => clearTimeout(timer);
    }, [time, now]);

    return Number.isFinite(time) && time <= now;
}
