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
        expect(updated.slug).toBe('zmieniony-tytul');
        expect(
            (await fetchNews(1, 'inne')).data.some((n) => n.id === post.id)
        ).toBe(true);
        expect(
            (await fetchNews(1, 'film')).data.every(
                (n) => n.category === 'film'
            )
        ).toBe(true);
        expect((await fetchNewsBySlug('zmieniony-tytul')).title).toBe(
            'Zmieniony tytuł'
        );

        await deleteNews(post.id, token);
        await expect(fetchAdminNewsById(token, post.id)).rejects.toBe(
            txt.errors.badRequest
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

        await updateCalendarEvent(
            created.id,
            { ...input, category: 'road' },
            token
        );
        expect((await fetchCalendarEventById(created.id)).category).toBe(
            'road'
        );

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
