import { describe, it, expect } from 'vitest';
import {
    groupEventsByMonth,
    isPastEvent,
    monthLabel,
    validateCalendarInput,
} from '../calendar';
import { txt } from '@/nls/texts';
import { CalendarEvent } from '@/types/calendar';

function event(
    id: number,
    start_date: string,
    end_date: string | null = null
): CalendarEvent {
    return {
        id,
        name: `Event ${id}`,
        start_date,
        end_date,
        location: 'Toruń',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: null,
    };
}

describe('monthLabel', () => {
    it('returns capitalized Polish month and year', () => {
        expect(monthLabel('2027-02')).toBe('Luty 2027');
    });
});

describe('groupEventsByMonth', () => {
    const events = [
        event(1, '2027-02-20'),
        event(2, '2027-01-30'),
        event(3, '2027-02-12'),
    ];

    it('returns empty array for no events', () => {
        expect(groupEventsByMonth([])).toEqual([]);
    });

    it('groups ascending by month', () => {
        const groups = groupEventsByMonth(events);
        expect(groups.map((g) => g.key)).toEqual(['2027-01', '2027-02']);
        expect(groups[1]?.events.map((e) => e.id)).toEqual([3, 1]);
    });

    it('groups descending by month', () => {
        const groups = groupEventsByMonth(events, 'desc');
        expect(groups.map((g) => g.key)).toEqual(['2027-02', '2027-01']);
        expect(groups[0]?.events.map((e) => e.id)).toEqual([1, 3]);
    });
});

describe('isPastEvent', () => {
    it('uses end date when present', () => {
        expect(
            isPastEvent(event(1, '2026-12-01', '2026-12-06'), '2026-12-05')
        ).toBe(false);
        expect(
            isPastEvent(event(1, '2026-12-01', '2026-12-04'), '2026-12-05')
        ).toBe(true);
    });

    it('treats an event on today as not past', () => {
        expect(isPastEvent(event(1, '2026-12-05'), '2026-12-05')).toBe(false);
    });
});

describe('validateCalendarInput', () => {
    const { id: _id, ...valid } = event(1, '2027-02-20', '2027-02-21');

    it('accepts valid input', () => {
        expect(validateCalendarInput(valid)).toBeNull();
    });

    it('requires name, start date and location', () => {
        expect(validateCalendarInput({ ...valid, location: '' })).toBe(
            txt.admin.calendar.requiredFields
        );
    });

    it('rejects end date before start date', () => {
        expect(
            validateCalendarInput({ ...valid, end_date: '2027-02-19' })
        ).toBe(txt.admin.calendar.invalidDates);
    });

    it('rejects invalid links', () => {
        expect(validateCalendarInput({ ...valid, details_url: 'foo' })).toBe(
            txt.admin.invalidUrl
        );
    });
});
