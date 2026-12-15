import { User } from '@/types/user';

// Roles are not hierarchical on the backend: a route passes for its own role
// or for `admin`. Show only what the user's roles can use.

export type Role = 'admin' | 'user' | 'organizer' | 'editor';

/** News, calendar, broadcasts and venues (`/admin`). */
export const CONTENT_ROLES: readonly Role[] = ['admin', 'editor'];

/** Typer events and questions. */
export const TYPER_ROLES: readonly Role[] = ['admin', 'organizer'];

/** User management. */
export const ADMIN_ROLES: readonly Role[] = ['admin'];

export function hasAnyRole(
    user: Pick<User, 'roles'> | null | undefined,
    roles: readonly Role[]
): boolean {
    return !!user?.roles?.some((role) => roles.includes(role as Role));
}

export function isAdmin(user: Pick<User, 'roles'> | null | undefined) {
    return hasAnyRole(user, ADMIN_ROLES);
}

export function canManageContent(user: Pick<User, 'roles'> | null | undefined) {
    return hasAnyRole(user, CONTENT_ROLES);
}

export function canManageTyper(user: Pick<User, 'roles'> | null | undefined) {
    return hasAnyRole(user, TYPER_ROLES);
}
