'use client';

import { useUserStore } from '@/store/user';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { loginUrl } from '@/lib/url';

export function PrivateContent({
    children,
    fallback = null,
    loading = fallback,
    redirect = false,
}: {
    children: React.ReactNode;
    /** Rendered when the user is signed out. */
    fallback?: React.ReactNode;
    /** Rendered until the stored session has been restored (defaults to `fallback`). */
    loading?: React.ReactNode;
    redirect?: boolean;
}) {
    const router = useRouter();
    const { user, token, hydrated, signedOutByUser } = useUserStore();

    useEffect(() => {
        if (hydrated && (!user || !token) && redirect) {
            router.replace(
                signedOutByUser
                    ? loginUrl()
                    : loginUrl(
                          window.location.pathname + window.location.search
                      )
            );
        }
    }, [hydrated, user, token, redirect, router, signedOutByUser]);

    if (!hydrated) return loading;
    if (!user || !token) return fallback;

    return <>{children}</>;
}
