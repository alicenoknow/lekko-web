'use client';

import { hasAnyRole, Role } from '@/lib/admin';
import { useUserStore } from '@/store/user';

interface RoleOnlyProps {
    /** Rendered when the user has any of these roles. */
    roles: readonly Role[];
    children: React.ReactNode;
    fallback?: React.ReactNode;
}

export const RoleOnly = ({
    roles,
    children,
    fallback = null,
}: RoleOnlyProps) => {
    const { user, hydrated } = useUserStore();
    if (!hydrated) return null;

    return hasAnyRole(user, roles) ? <>{children}</> : <>{fallback}</>;
};
