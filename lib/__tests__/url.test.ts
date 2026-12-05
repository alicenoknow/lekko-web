import { describe, it, expect } from 'vitest';
import { loginUrl, safeNextPath } from '../url';

describe('safeNextPath', () => {
    it('allows same-site paths only', () => {
        expect(safeNextPath('/typer/ranking?eventId=3')).toBe(
            '/typer/ranking?eventId=3'
        );
        expect(safeNextPath('//evil.com')).toBeNull();
        expect(safeNextPath('/\\evil.com')).toBeNull();
        expect(safeNextPath('https://evil.com')).toBeNull();
        expect(safeNextPath('/user/login')).toBeNull();
        expect(safeNextPath(null)).toBeNull();
    });

    it('builds login URLs with an encoded return path', () => {
        expect(loginUrl('/typer/event/4')).toBe(
            '/user/login?next=%2Ftyper%2Fevent%2F4'
        );
        expect(loginUrl()).toBe('/user/login');
    });
});
