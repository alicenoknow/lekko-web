import { describe, it, expect } from 'vitest';
import {
    buildMonthGrid,
    eventsInMonth,
    eventsOnDay,
    groupEventsByMonth,
    isMonthKey,
    shiftMonth,
    isPastEvent,
    monthLabel,
    parseSlugList,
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
        slug: `event-${id}`,
        name: `Event ${id}`,
        start_date,
        end_date,
        location: 'Toruń',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: null,
        environment: null,
        tier: null,
        lekko_competition_slugs: [],
        medal_note: null,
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

describe('month grid', () => {
    it('builds Monday-first weeks padded with adjacent days', () => {
        // October 2026 starts on a Thursday and ends on a Saturday.
        const weeks = buildMonthGrid('2026-10');
        expect(weeks).toHaveLength(5);
        expect(weeks[0]!.map((d) => d.date)).toEqual([
            '2026-09-28',
            '2026-09-29',
            '2026-09-30',
            '2026-10-01',
            '2026-10-02',
            '2026-10-03',
            '2026-10-04',
        ]);
        expect(weeks[0]![2]!.inMonth).toBe(false);
        expect(weeks[4]![6]).toEqual({
            date: '2026-11-01',
            day: 1,
            inMonth: false,
        });
    });

    it('handles a month that fills exactly four weeks', () => {
        expect(buildMonthGrid('2027-02')).toHaveLength(4);
    });

    it('shifts months across year boundaries', () => {
        expect(shiftMonth('2026-12', 1)).toBe('2027-01');
        expect(shiftMonth('2027-01', -1)).toBe('2026-12');
    });

    it('validates month keys', () => {
        expect(isMonthKey('2027-02')).toBe(true);
        expect(isMonthKey('2027-13')).toBe(false);
        expect(isMonthKey(null)).toBe(false);
    });

    it('finds events on a day, including multi-day events', () => {
        const events = [
            event(1, '2027-02-20', '2027-02-21'),
            event(2, '2027-02-21'),
        ];
        expect(eventsOnDay(events, '2027-02-21').map((e) => e.id)).toEqual([
            1, 2,
        ]);
        expect(eventsOnDay(events, '2027-02-22')).toEqual([]);
    });

    it('lists events overlapping a month, sorted', () => {
        const events = [
            event(1, '2027-03-02'),
            event(2, '2027-02-27', '2027-03-01'),
            event(3, '2027-04-01'),
        ];
        expect(eventsInMonth(events, '2027-03').map((e) => e.id)).toEqual([
            2, 1,
        ]);
    });
});

describe('parseSlugList', () => {
    it('splits on commas and whitespace, dropping blanks and duplicates', () => {
        expect(
            parseSlugList(' me-2026, hme-2027 ,, me-2026\nmp-2027 ')
        ).toEqual(['me-2026', 'hme-2027', 'mp-2027']);
        expect(parseSlugList('')).toEqual([]);
    });
});
