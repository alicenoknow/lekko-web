import { describe, it, expect } from 'vitest';
import { isActivePath } from '../NavButton';

describe('isActivePath', () => {
    it('matches the exact route', () => {
        expect(isActivePath('/aktualnosci', '/aktualnosci')).toBe(true);
    });

    it('matches nested routes', () => {
        expect(isActivePath('/aktualnosci/witamy', '/aktualnosci')).toBe(true);
    });

    it('does not match routes sharing a prefix', () => {
        expect(isActivePath('/aktualnosci-archiwum', '/aktualnosci')).toBe(
            false
        );
    });

    it('handles a missing pathname', () => {
        expect(isActivePath(null, '/aktualnosci')).toBe(false);
    });
});
