import { describe, it, expect } from 'vitest';
import { isActivePath } from '../NavButton';

describe('isActivePath', () => {
    it('matches the exact route', () => {
        expect(isActivePath('/news', '/news')).toBe(true);
    });

    it('matches nested routes', () => {
        expect(isActivePath('/news/witamy', '/news')).toBe(true);
    });

    it('does not match routes sharing a prefix', () => {
        expect(isActivePath('/newsletter', '/news')).toBe(false);
    });

    it('handles a missing pathname', () => {
        expect(isActivePath(null, '/news')).toBe(false);
    });
});
