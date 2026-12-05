import { describe, it, expect } from 'vitest';
import { filterMockEvents } from '../api/calendar';
import { mockCalendarEvents } from '../api/mocks/calendar';

const ids = (params: Parameters<typeof filterMockEvents>[0]) =>
    filterMockEvents(params).data.map((e) => e.id);

describe('filterMockEvents', () => {
    it('returns everything without bounds', () => {
        expect(ids({})).toHaveLength(mockCalendarEvents.length);
    });

    it('includes multi-day events that end on the lower bound', () => {
        // Mistrzostwa Europy: 2026-08-10 – 2026-08-16
        expect(ids({ from: '2026-08-16', to: '2026-08-16' })).toEqual([5]);
    });

    it('ignores a time part on the bounds', () => {
        expect(ids({ from: '2026-08-16T00:00:00Z', to: '2026-08-16' })).toEqual(
            [5]
        );
    });

    it('returns nothing for an empty month', () => {
        expect(ids({ from: '2026-12-01', to: '2026-12-31' })).toEqual([]);
    });
});
