import { describe, it, expect } from 'vitest';
import nextConfig from '../../next.config.mjs';
import { calendarPath, newsListPath, newsPostPath, ROUTES } from '../routes';

describe('public routes', () => {
    it('uses Polish paths', () => {
        expect(ROUTES.news).toBe('/aktualnosci');
        expect(ROUTES.calendar).toBe('/kalendarz');
    });

    it('builds article links', () => {
        expect(newsPostPath('witamy-w-lekkoatletawce')).toBe(
            '/aktualnosci/witamy-w-lekkoatletawce'
        );
        expect(newsPostPath('a/b c')).toBe('/aktualnosci/a%2Fb%20c');
    });

    it('keeps the first list page on the bare path', () => {
        expect(newsListPath()).toBe('/aktualnosci');
        expect(newsListPath(1)).toBe('/aktualnosci');
        expect(newsListPath(3)).toBe('/aktualnosci?page=3');
    });

    it('keeps the current month on the bare calendar path', () => {
        expect(calendarPath()).toBe('/kalendarz');
        expect(calendarPath('2027-02', '2027-02')).toBe('/kalendarz');
        expect(calendarPath('2027-03', '2027-02')).toBe(
            '/kalendarz?month=2027-03'
        );
    });
});

describe('redirects from the old English paths', () => {
    it('permanently redirects news and calendar', async () => {
        const redirects = (await nextConfig.redirects?.()) ?? [];
        const find = (source: string) =>
            redirects.find((r) => r.source === source);

        expect(find('/news')).toEqual({
            source: '/news',
            destination: '/aktualnosci',
            permanent: true,
        });
        expect(find('/news/:slug')).toEqual({
            source: '/news/:slug',
            destination: '/aktualnosci/:slug',
            permanent: true,
        });
        expect(find('/calendar')).toEqual({
            source: '/calendar',
            destination: '/kalendarz',
            permanent: true,
        });
        expect(find('/ranking')?.destination).toBe('/typer/ranking');
    });
});

describe('filtered list paths', () => {
    it('adds the news category before the page', () => {
        expect(newsListPath(1, 'wywiad')).toBe('/aktualnosci?kategoria=wywiad');
        expect(newsListPath(2, 'wywiad')).toBe(
            '/aktualnosci?kategoria=wywiad&page=2'
        );
    });

    it('carries calendar filters and drops empty ones', () => {
        expect(
            calendarPath('2027-03', '2027-02', {
                place: 'hala',
                tier: 'indoor_tour_gold',
            })
        ).toBe('/kalendarz?month=2027-03&miejsce=hala&klasa=indoor_tour_gold');
        expect(calendarPath('2027-02', '2027-02', { place: null })).toBe(
            '/kalendarz'
        );
    });
});
