import { describe, expect, it } from 'vitest';
import { canManageContent, canManageTyper, isAdmin } from '../admin';

const user = (...roles: string[]) => ({ roles });

describe('role checks', () => {
    it('lets editors manage content only', () => {
        const editor = user('user', 'editor');
        expect(canManageContent(editor)).toBe(true);
        expect(canManageTyper(editor)).toBe(false);
        expect(isAdmin(editor)).toBe(false);
    });

    it('lets organizers manage the typer only', () => {
        const organizer = user('user', 'organizer');
        expect(canManageTyper(organizer)).toBe(true);
        expect(canManageContent(organizer)).toBe(false);
    });

    it('lets admins do everything', () => {
        const admin = user('admin');
        expect(canManageContent(admin)).toBe(true);
        expect(canManageTyper(admin)).toBe(true);
        expect(isAdmin(admin)).toBe(true);
    });

    it('handles missing users and plain users', () => {
        expect(canManageContent(null)).toBe(false);
        expect(canManageTyper(user('user'))).toBe(false);
    });
});
