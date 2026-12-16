import {
    CALENDAR_CATEGORIES,
    CALENDAR_ENVIRONMENTS,
    TIER_PATTERN,
    CalendarEvent,
    CalendarEventInput,
} from '@/types/calendar';
import { ValidationApiError, ValidationErrorDetailsType } from '@/types/errors';
import { slugify } from '@/lib/news';
import { mockValidationError } from '.';

export const mockCalendarEvents: CalendarEvent[] = [
    {
        id: 1,
        slug: 'mityng-halowy-lodz-2027',
        name: 'Mityng halowy – Łódź',
        start_date: '2027-01-30',
        end_date: null,
        location: 'Łódź',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: null,
        environment: 'indoor',
        tier: 'indoor_tour_silver',
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 2,
        slug: 'mityng-halowy-torun-2027',
        name: 'Mityng halowy – Toruń',
        start_date: '2027-02-12',
        end_date: null,
        location: 'Toruń',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: null,
        environment: 'indoor',
        tier: 'indoor_tour_gold',
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 3,
        slug: 'halowe-mistrzostwa-polski-2027',
        name: 'Halowe Mistrzostwa Polski',
        start_date: '2027-02-20',
        end_date: '2027-02-21',
        location: 'Toruń',
        country: 'POL',
        category: 'championship',
        details_url: null,
        results_url: null,
        environment: 'indoor',
        tier: null,
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 4,
        slug: 'halowe-mistrzostwa-europy-2027',
        name: 'Halowe Mistrzostwa Europy',
        start_date: '2027-03-05',
        end_date: '2027-03-07',
        location: 'TBA',
        country: null,
        category: 'championship',
        details_url: null,
        results_url: null,
        environment: 'indoor',
        tier: 'championship',
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 5,
        slug: 'mistrzostwa-europy-2026',
        name: 'Mistrzostwa Europy',
        start_date: '2026-08-10',
        end_date: '2026-08-16',
        location: 'Birmingham',
        country: 'GBR',
        category: 'championship',
        details_url: null,
        results_url: null,
        environment: 'outdoor',
        tier: 'championship',
        lekko_competition_slugs: ['27-mistrzostwa-europy-2026'],
        medal_note: 'Polska: 2 złote, 1 srebrny, 3 brązowe',
    },
    {
        id: 6,
        slug: 'memorial-kamili-skolimowskiej-2026',
        name: 'Memoriał Kamili Skolimowskiej',
        start_date: '2026-08-23',
        end_date: null,
        location: 'Chorzów',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: null,
        environment: 'outdoor',
        tier: 'diamond_league',
        lekko_competition_slugs: [
            '17-memorial-kamili-skolimowskiej-2026-08-23',
        ],
        medal_note: null,
    },
    {
        id: 7,
        slug: 'grand-prix-warszawy-w-biegach-przelajowych-2026',
        name: 'Grand Prix Warszawy w biegach przełajowych',
        start_date: '2026-12-13',
        end_date: null,
        location: 'Warszawa',
        country: 'POL',
        category: 'cross_country',
        details_url: null,
        results_url: null,
        environment: 'outdoor',
        tier: null,
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 8,
        slug: 'mistrzostwa-europy-w-biegach-przelajowych-2026',
        name: 'Mistrzostwa Europy w biegach przełajowych',
        start_date: '2026-12-12',
        end_date: '2026-12-13',
        location: 'Lagoa',
        country: 'PRT',
        category: 'championship',
        details_url: null,
        results_url: null,
        environment: 'outdoor',
        tier: null,
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 9,
        slug: 'bieg-sylwestrowy-2026',
        name: 'Bieg Sylwestrowy',
        start_date: '2026-12-31',
        end_date: null,
        location: 'Trzebnica',
        country: 'POL',
        category: 'road',
        details_url: null,
        results_url: null,
        environment: 'outdoor',
        tier: null,
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 10,
        slug: 'mityng-w-bydgoszczy-2027',
        name: 'Mityng w Bydgoszczy',
        start_date: '2027-06-04',
        end_date: null,
        location: 'Bydgoszcz',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: null,
        environment: 'outdoor',
        tier: 'continental_tour_gold',
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 11,
        slug: 'memorial-kamili-skolimowskiej-2027',
        name: 'Memoriał Kamili Skolimowskiej',
        start_date: '2027-08-22',
        end_date: null,
        location: 'Chorzów',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: null,
        environment: 'outdoor',
        tier: 'diamond_league',
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 12,
        slug: 'mistrzostwa-swiata-2027',
        name: 'Mistrzostwa Świata',
        start_date: '2027-09-11',
        end_date: '2027-09-19',
        location: 'Pekin',
        country: 'CHN',
        category: 'championship',
        details_url: null,
        results_url: null,
        environment: 'outdoor',
        tier: 'championship',
        lekko_competition_slugs: [],
        medal_note: null,
    },
    {
        id: 13,
        slug: 'mityng-halowy-karlsruhe-2027',
        name: 'Mityng halowy – Karlsruhe',
        start_date: '2027-02-05',
        end_date: null,
        location: 'Karlsruhe',
        country: 'DEU',
        category: 'meeting',
        details_url: null,
        results_url: null,
        environment: 'indoor',
        tier: 'indoor_tour_gold',
        lekko_competition_slugs: [],
        medal_note: null,
    },
];

/** Mirrors the validation we expect from the backend. */
export function mockValidateCalendarEvent(
    input: CalendarEventInput
): ValidationApiError | null {
    for (const field of ['name', 'start_date', 'location'] as const) {
        if (!input[field]?.trim())
            return mockValidationError(
                field,
                ValidationErrorDetailsType.Required
            );
    }
    if (input.end_date && input.end_date < input.start_date)
        return mockValidationError('end_date', ValidationErrorDetailsType.Gte);
    if (!CALENDAR_CATEGORIES.includes(input.category))
        return mockValidationError(
            'category',
            ValidationErrorDetailsType.OneOf
        );
    if (
        input.environment !== null &&
        !CALENDAR_ENVIRONMENTS.includes(input.environment)
    )
        return mockValidationError(
            'environment',
            ValidationErrorDetailsType.OneOf
        );
    // Like the backend: any lowercase identifier, not only CALENDAR_TIERS.
    if (
        input.tier !== null &&
        (input.tier.length > 50 || !TIER_PATTERN.test(input.tier))
    )
        return mockValidationError(
            'tier',
            ValidationErrorDetailsType.Validation
        );
    return null;
}

/** Name plus start year, e.g. `mistrzostwa-europy-2026`. */
export function uniqueEventSlug(name: string, startDate: string): string {
    const base = `${slugify(name) || 'zawody'}-${startDate.slice(0, 4)}`;
    let slug = base;
    for (let i = 2; mockCalendarEvents.some((e) => e.slug === slug); i++)
        slug = `${base}-${i}`;
    return slug;
}
