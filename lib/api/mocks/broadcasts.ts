import { BroadcastEvent, BroadcastWithEvent } from '@/types/broadcasts';
import { addDays, warsawOffset } from '@/lib/broadcasts';
import { todayIsoDate } from '@/lib/dateUtils';

const events = {
    lodz: {
        id: 1,
        slug: 'mityng-halowy-lodz',
        name: 'Mityng halowy – Łódź',
        location: 'Łódź',
    },
    torun: {
        id: 2,
        slug: 'mityng-halowy-torun',
        name: 'Mityng halowy – Toruń',
        location: 'Toruń',
    },
    hmp: {
        id: 3,
        slug: 'halowe-mistrzostwa-polski',
        name: 'Halowe Mistrzostwa Polski',
        location: 'Toruń',
    },
    sylwester: {
        id: 9,
        slug: 'bieg-sylwestrowy',
        name: 'Bieg Sylwestrowy',
        location: 'Trzebnica',
    },
} satisfies Record<string, BroadcastEvent>;

type Seed = Pick<BroadcastWithEvent, 'channel' | 'url' | 'note' | 'event'> & {
    /** Days from today (Polish calendar). */
    day: number;
    start: string;
    end: string | null;
};

// Fictional schedule, laid out relative to today so the list is never empty.
const seeds: Seed[] = [
    {
        day: 0,
        start: '17:30',
        end: '20:00',
        channel: 'TVP Sport',
        url: 'https://sport.tvp.pl',
        note: 'Studio od 17:00',
        event: events.lodz,
    },
    {
        day: 1,
        start: '12:00',
        end: null,
        channel: 'Eurosport 1',
        url: null,
        note: null,
        event: events.torun,
    },
    {
        day: 1,
        start: '18:15',
        end: '21:00',
        channel: 'TVP Sport',
        url: 'https://sport.tvp.pl',
        note: 'Sesja wieczorna',
        event: events.torun,
    },
    {
        day: 4,
        start: '10:30',
        end: '13:00',
        channel: 'sport.tvp.pl',
        url: 'https://sport.tvp.pl',
        note: 'Tylko w internecie',
        event: events.hmp,
    },
    {
        day: 4,
        start: '16:00',
        end: '19:30',
        channel: 'TVP Sport',
        url: null,
        note: 'Finały',
        event: events.hmp,
    },
    {
        day: 9,
        start: '11:00',
        end: '12:30',
        channel: 'Polsat Sport 2',
        url: null,
        note: null,
        event: events.sylwester,
    },
    {
        day: 20,
        start: '18:00',
        end: null,
        channel: 'Eurosport 2',
        url: null,
        note: 'Poza oknem 14 dni',
        event: events.lodz,
    },
];

export function buildMockBroadcasts(
    today: string = todayIsoDate()
): BroadcastWithEvent[] {
    return seeds.map(({ day, start, end, ...rest }, index) => {
        const date = addDays(today, day);
        const offset = warsawOffset(date);
        return {
            ...rest,
            id: index + 1,
            calendar_event_id: rest.event.id,
            starts_at: `${date}T${start}:00${offset}`,
            ends_at: end ? `${date}T${end}:00${offset}` : null,
        };
    });
}

// Admin writes replace the generated list with an in-memory copy.
let store: BroadcastWithEvent[] | null = null;

/** The mutable list the mock write endpoints work on. */
export function mockBroadcastStore(): BroadcastWithEvent[] {
    store ??= buildMockBroadcasts();
    return store;
}

/** Current mock broadcasts: the edited copy if there is one. */
export function currentMockBroadcasts(today?: string): BroadcastWithEvent[] {
    return today === undefined && store ? store : buildMockBroadcasts(today);
}

export function resetMockBroadcasts(): void {
    store = null;
}
