import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import {
    createNews,
    deleteNews,
    fetchAdminNewsById,
    fetchNews,
    fetchNewsBySlug,
    setNewsStatus,
    updateNews,
} from '../news';
import {
    createCalendarEvent,
    deleteCalendarEvent,
    fetchCalendarEventById,
    fetchCalendarEvents,
    updateCalendarEvent,
} from '../calendar';
import { getErrorMessage } from '../common';
import { txt } from '@/nls/texts';

beforeAll(() =>
    vi.useFakeTimers({ shouldAdvanceTime: true, advanceTimeDelta: 100 })
);
afterAll(() => vi.useRealTimers());

const token = 'token';

describe('mock news API', () => {
    it('keeps drafts out of public lists until published', async () => {
        const post = await createNews(
            {
                title: 'Nowy wpis',
                excerpt: 'Zajawka',
                content: 'Treść',
                image_url: null,
                category: 'inne',
                author_name: 'Redakcja',
                calendar_event_id: null,
            },
            token
        );
        expect(post.status).toBe('draft');
        expect(post.slug).toBe('nowy-wpis');

        // A draft's slug still follows its title.
        const renamed = await updateNews(
            post.id,
            { ...post, title: 'Nowy wpis po zmianie' },
            token
        );
        expect(renamed.slug).toBe('nowy-wpis-po-zmianie');
        Object.assign(post, renamed);
        expect(post.author_name).toBe('Redakcja');
        expect(post.updated_at).toEqual(expect.any(String));

        const before = await fetchNews(1);
        expect(before.data.some((n) => n.id === post.id)).toBe(false);
        await expect(fetchNewsBySlug(post.slug)).rejects.toThrow();

        const published = await setNewsStatus(post.id, 'published', token);
        expect(published.published_at).not.toBeNull();
        expect((await fetchNews(1)).data[0]?.id).toBe(post.id);

        const updated = await updateNews(
            post.id,
            { ...post, title: 'Zmieniony tytuł' },
            token
        );
        // Published once: the slug is fixed.
        expect(updated.slug).toBe('nowy-wpis-po-zmianie');
        expect(
            (await fetchNews(1, 'inne')).data.some((n) => n.id === post.id)
        ).toBe(true);
        expect(
            (await fetchNews(1, 'film')).data.every(
                (n) => n.category === 'film'
            )
        ).toBe(true);
        expect((await fetchNewsBySlug('nowy-wpis-po-zmianie')).title).toBe(
            'Zmieniony tytuł'
        );

        await deleteNews(post.id, token);
        await expect(fetchAdminNewsById(token, post.id)).rejects.toBe(
            txt.errors.notFound
        );
    });

    it('maps backend validation errors via handleError', async () => {
        const error = await createNews(
            {
                title: '',
                excerpt: '',
                content: '',
                image_url: null,
                category: 'inne',
                author_name: '',
                calendar_event_id: null,
            },
            token
        ).catch((e) => e);
        expect(error).toBe(txt.errors.requiredFields);
        expect(getErrorMessage(error, 'fallback')).toBe(
            txt.errors.requiredFields
        );
        expect(getErrorMessage(new Error('x'), 'fallback')).toBe('fallback');
    });
});

describe('mock calendar API', () => {
    it('creates, updates and deletes events', async () => {
        const input = {
            name: 'Mityng testowy',
            start_date: '2027-05-01',
            end_date: null,
            location: 'Warszawa',
            country: 'POL',
            category: 'race_walk' as const,
            details_url: null,
            results_url: null,
            environment: 'outdoor' as const,
            tier: 'indoor_tour_gold' as const,
            lekko_competition_slugs: ['mityng-testowy-2027'],
            medal_note: null,
        };
        const created = await createCalendarEvent(input, token);
        expect(created.slug).toBe('mityng-testowy-2027');
        expect((await fetchCalendarEvents()).data).toContainEqual(created);

        const updated = await updateCalendarEvent(
            created.id,
            { ...input, name: 'Inna nazwa', category: 'road' },
            token
        );
        expect(updated.slug).toBe('mityng-testowy-2027');
        expect((await fetchCalendarEventById(created.id)).category).toBe(
            'road'
        );

        const bySlug = await fetchCalendarEventById(created.slug);
        expect(bySlug.id).toBe(created.id);
        expect(bySlug.broadcasts).toEqual([]);

        // Any lowercase identifier is a valid tier, like on the backend.
        const newTier = await updateCalendarEvent(
            created.id,
            { ...input, tier: 'world_athletics_label' },
            token
        );
        expect(newTier.tier).toBe('world_athletics_label');
        await expect(
            updateCalendarEvent(
                created.id,
                { ...input, tier: 'Zła klasa' },
                token
            )
        ).rejects.toBe(txt.errors.validation);

        await deleteCalendarEvent(created.id, token);
        expect(
            (await fetchCalendarEvents()).data.some((e) => e.id === created.id)
        ).toBe(false);
    });

    it('rejects end date before start date', async () => {
        await expect(
            createCalendarEvent(
                {
                    name: 'X',
                    start_date: '2027-05-02',
                    end_date: '2027-05-01',
                    location: 'Y',
                    country: null,
                    category: 'other',
                    details_url: null,
                    results_url: null,
                    environment: null,
                    tier: null,
                    lekko_competition_slugs: [],
                    medal_note: null,
                },
                token
            )
        ).rejects.toBe(txt.errors.validation);
    });
});

describe('mock broadcasts API', () => {
    it('creates, updates and deletes a broadcast of an event', async () => {
        const {
            createBroadcast,
            deleteBroadcast,
            fetchBroadcasts,
            updateBroadcast,
        } = await import('../broadcasts');
        const input = {
            channel: 'TVP Sport',
            starts_at: '2031-02-01T18:00:00+01:00',
            ends_at: null,
            url: null,
            note: null,
        };
        const created = await createBroadcast(1, input, token);
        expect(created.calendar_event_id).toBe(1);
        const listed = async () =>
            (await fetchBroadcasts({ from: '2031-02-01', to: '2031-02-01' }))
                .data;
        expect((await listed()).map((b) => b.id)).toEqual([created.id]);
        expect((await listed())[0]!.event.id).toBe(1);

        await updateBroadcast(
            created.id,
            { ...input, channel: 'Eurosport 1', note: 'Finały' },
            token
        );
        expect((await listed())[0]).toMatchObject({
            channel: 'Eurosport 1',
            note: 'Finały',
        });

        await deleteBroadcast(created.id, token);
        expect(await listed()).toEqual([]);
    });

    it('rejects a broadcast without a channel or for a missing event', async () => {
        const { createBroadcast } = await import('../broadcasts');
        const input = {
            channel: ' ',
            starts_at: '2031-02-01T18:00:00+01:00',
            ends_at: null,
            url: null,
            note: null,
        };
        await expect(createBroadcast(1, input, token)).rejects.toThrow();
        await expect(
            createBroadcast(99999, { ...input, channel: 'TVP' }, token)
        ).rejects.toThrow();
    });
});

describe('mock venues API', () => {
    it('creates, updates and deletes a venue', async () => {
        const {
            createVenue,
            deleteVenue,
            fetchVenueBySlug,
            fetchVenues,
            updateVenue,
            VenueNotFoundError,
        } = await import('../venues');
        const input = {
            name: 'Hala Testowa',
            city: 'Spała',
            description: 'Opis',
            photo_url: null,
            photo_author: null,
            photo_licence: null,
            lekko_city: null,
        };
        const created = await createVenue(input, token);
        expect(created.slug).toBe('hala-testowa');
        expect((await fetchVenues()).data.map((v) => v.id)).toContain(
            created.id
        );

        const updated = await updateVenue(
            created.id,
            { ...input, name: 'Hala Nowa', lekko_city: 'Spała' },
            token
        );
        // The slug is the public address, so a rename keeps it.
        expect(updated).toMatchObject({
            slug: 'hala-testowa',
            name: 'Hala Nowa',
            lekko_city: 'Spała',
        });

        await deleteVenue(created.id, token);
        await expect(fetchVenueBySlug('hala-testowa')).rejects.toBeInstanceOf(
            VenueNotFoundError
        );
    });

    it('requires a name and a city', async () => {
        const { createVenue } = await import('../venues');
        await expect(
            createVenue(
                {
                    name: '',
                    city: 'Spała',
                    description: '',
                    photo_url: null,
                    photo_author: null,
                    photo_licence: null,
                    lekko_city: null,
                },
                token
            )
        ).rejects.toThrow();
    });
});
