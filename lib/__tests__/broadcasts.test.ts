import { describe, it, expect } from 'vitest';
import {
    addDays,
    broadcastWindow,
    formatDayHeading,
    formatTime,
    groupBroadcastsByDay,
} from '../broadcasts';
import { filterMockBroadcasts } from '../api/broadcasts';
import { BroadcastWithEvent } from '@/types/broadcasts';

const broadcast = (id: number, starts_at: string): BroadcastWithEvent => ({
    id,
    calendar_event_id: 1,
    channel: 'TVP Sport',
    starts_at,
    ends_at: null,
    url: null,
    note: null,
    event: { id: 1, slug: 'mityng', name: 'Mityng', location: 'Łódź' },
});

describe('groupBroadcastsByDay', () => {
    it('returns no days for no broadcasts', () => {
        expect(groupBroadcastsByDay([])).toEqual([]);
    });

    it('groups by day and sorts days and broadcasts chronologically', () => {
        const days = groupBroadcastsByDay([
            broadcast(3, '2026-12-17T10:00:00+01:00'),
            broadcast(2, '2026-12-15T20:00:00+01:00'),
            broadcast(1, '2026-12-15T12:00:00+01:00'),
        ]);
        expect(
            days.map((d) => [d.date, d.broadcasts.map((b) => b.id)])
        ).toEqual([
            ['2026-12-15', [1, 2]],
            ['2026-12-17', [3]],
        ]);
    });

    it('uses the Polish calendar day, whatever offset the API sends', () => {
        const days = groupBroadcastsByDay([
            // 00:30 in Poland on the 16th.
            broadcast(1, '2026-12-15T23:30:00Z'),
            // 23:30 in Poland on the 15th.
            broadcast(2, '2026-12-15T17:30:00-05:00'),
            // Summer time: 00:15 in Poland on 2 July.
            broadcast(3, '2026-07-01T22:15:00Z'),
        ]);
        expect(
            days.map((d) => [d.date, d.broadcasts.map((b) => b.id)])
        ).toEqual([
            ['2026-07-02', [3]],
            ['2026-12-15', [2]],
            ['2026-12-16', [1]],
        ]);
    });

    it('skips broadcasts with an unparseable start', () => {
        expect(groupBroadcastsByDay([broadcast(1, 'soon')])).toEqual([]);
    });

    it('does not mutate its input', () => {
        const input = [
            broadcast(2, '2026-12-16T10:00:00+01:00'),
            broadcast(1, '2026-12-15T10:00:00+01:00'),
        ];
        groupBroadcastsByDay(input);
        expect(input.map((b) => b.id)).toEqual([2, 1]);
    });
});

describe('broadcast dates', () => {
    it('covers 14 days including today', () => {
        expect(broadcastWindow('2026-12-25')).toEqual({
            from: '2026-12-25',
            to: '2027-01-07',
        });
    });

    it('shifts dates across month ends', () => {
        expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    });

    it('formats Polish time and day headings', () => {
        expect(formatTime('2026-12-15T17:30:00Z')).toBe('18:30');
        expect(formatDayHeading('2026-12-15')).toBe('wtorek, 15 grudnia');
    });
});

describe('filterMockBroadcasts', () => {
    const today = '2026-12-15';

    it('keeps only broadcasts inside the window', () => {
        const { data } = filterMockBroadcasts(broadcastWindow(today), today);
        expect(data.length).toBeGreaterThan(0);
        for (const b of data) {
            expect(b.starts_at >= '2026-12-15').toBe(true);
            expect(b.starts_at < '2026-12-29').toBe(true);
        }
        expect(filterMockBroadcasts({}, today).data.length).toBeGreaterThan(
            data.length
        );
    });

    it('returns nothing for a window without broadcasts', () => {
        expect(
            filterMockBroadcasts(
                { from: '2026-12-17', to: '2026-12-18' },
                today
            ).data
        ).toEqual([]);
    });

    it('writes starts_at with the Polish offset', () => {
        expect(filterMockBroadcasts({}, today).data[0]!.starts_at).toBe(
            '2026-12-15T17:30:00+01:00'
        );
        expect(filterMockBroadcasts({}, '2026-07-01').data[0]!.starts_at).toBe(
            '2026-07-01T17:30:00+02:00'
        );
    });
});

describe('Polish datetime-local conversion', () => {
    it('round-trips winter and summer times with the right offset', async () => {
        const { fromWarsawLocal, toWarsawLocal } =
            await import('@/lib/broadcasts');
        expect(fromWarsawLocal('2027-01-30T18:15')).toBe(
            '2027-01-30T18:15:00+01:00'
        );
        expect(fromWarsawLocal('2027-07-04T20:00')).toBe(
            '2027-07-04T20:00:00+02:00'
        );
        expect(toWarsawLocal('2027-07-04T18:00:00Z')).toBe('2027-07-04T20:00');
        expect(toWarsawLocal('nope')).toBe('');
    });
});
