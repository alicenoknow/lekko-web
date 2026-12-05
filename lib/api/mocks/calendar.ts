import {
    CALENDAR_CATEGORIES,
    CalendarEvent,
    CalendarEventInput,
} from '@/types/calendar';
import { ValidationApiError, ValidationErrorDetailsType } from '@/types/errors';
import { mockValidationError } from '.';

export const mockCalendarEvents: CalendarEvent[] = [
    {
        id: 1,
        name: 'Mityng halowy – Łódź',
        start_date: '2027-01-30',
        end_date: null,
        location: 'Łódź',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: null,
    },
    {
        id: 2,
        name: 'Mityng halowy – Toruń',
        start_date: '2027-02-12',
        end_date: null,
        location: 'Toruń',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: null,
    },
    {
        id: 3,
        name: 'Halowe Mistrzostwa Polski',
        start_date: '2027-02-20',
        end_date: '2027-02-21',
        location: 'Toruń',
        country: 'POL',
        category: 'championship',
        details_url: null,
        results_url: null,
    },
    {
        id: 4,
        name: 'Halowe Mistrzostwa Europy',
        start_date: '2027-03-05',
        end_date: '2027-03-07',
        location: 'TBA',
        country: null,
        category: 'championship',
        details_url: null,
        results_url: null,
    },
    {
        id: 5,
        name: 'Mistrzostwa Europy',
        start_date: '2026-08-10',
        end_date: '2026-08-16',
        location: 'Birmingham',
        country: 'GBR',
        category: 'championship',
        details_url: null,
        results_url: 'https://lekko.space',
    },
    {
        id: 6,
        name: 'Memoriał Kamili Skolimowskiej',
        start_date: '2026-08-23',
        end_date: null,
        location: 'Chorzów',
        country: 'POL',
        category: 'meeting',
        details_url: null,
        results_url: 'https://lekko.space',
    },
    {
        id: 7,
        name: 'Grand Prix Warszawy w biegach przełajowych',
        start_date: '2026-12-13',
        end_date: null,
        location: 'Warszawa',
        country: 'POL',
        category: 'cross_country',
        details_url: null,
        results_url: null,
    },
    {
        id: 8,
        name: 'Mistrzostwa Europy w biegach przełajowych',
        start_date: '2026-12-12',
        end_date: '2026-12-13',
        location: 'Lagoa',
        country: 'PRT',
        category: 'championship',
        details_url: null,
        results_url: null,
    },
    {
        id: 9,
        name: 'Bieg Sylwestrowy',
        start_date: '2026-12-31',
        end_date: null,
        location: 'Trzebnica',
        country: 'POL',
        category: 'road',
        details_url: null,
        results_url: null,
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
        return mockValidationError('category', ValidationErrorDetailsType.OneOf);
    return null;
}
