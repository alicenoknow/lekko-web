import { NewsInput, NewsPost } from '@/types/news';
import { ValidationApiError, ValidationErrorDetailsType } from '@/types/errors';
import { slugify } from '@/lib/news';
import { mockValidationError } from '.';

export const mockNews: NewsPost[] = [
    {
        id: 7,
        slug: 'kalendarz-sezonu-2027',
        title: 'Kalendarz sezonu 2027',
        excerpt: 'Pełny kalendarz startów na sezon 2027 już wkrótce.',
        content:
            'Pracujemy nad pełnym kalendarzem startów na sezon 2027.\n\nSzczegóły wkrótce.',
        image_url: null,
        status: 'draft',
        published_at: null,
        updated_at: '2026-12-10T09:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 6,
        slug: 'startuje-typer-sezonu-halowego',
        title: 'Startuje typer sezonu halowego',
        excerpt:
            'Sezon halowy tuż-tuż, a wraz z nim nowe wydarzenia w Typerze. Sprawdź, co przygotowaliśmy.',
        content:
            'Sezon halowy tuż-tuż, a wraz z nim nowe wydarzenia w Typerze.\n\nW najbliższych tygodniach dodamy pytania do wszystkich najważniejszych mityngów halowych. Punkty zdobyte w sezonie halowym liczą się do klasyfikacji generalnej.\n\nPowodzenia!',
        image_url: '/track.svg',
        status: 'published',
        published_at: '2026-12-01T10:00:00Z',
        updated_at: '2026-12-01T10:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 5,
        slug: 'podsumowanie-sezonu-letniego',
        title: 'Podsumowanie sezonu letniego',
        excerpt:
            'Za nami intensywny sezon letni. Zobacz, kto zdobył najwięcej punktów w klasyfikacji generalnej.',
        content:
            'Za nami intensywny sezon letni.\n\nDziękujemy wszystkim za udział w typowaniu. Pełny ranking znajdziesz w zakładce Ranking.',
        image_url: '/rings.svg',
        status: 'published',
        published_at: '2026-10-15T09:30:00Z',
        updated_at: '2026-10-15T09:30:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 4,
        slug: 'nowe-typy-pytan',
        title: 'Nowe typy pytań',
        excerpt:
            'Dodaliśmy pytania o ranking krajów i wartości liczbowe. Typowanie stało się jeszcze ciekawsze.',
        content:
            'Dodaliśmy pytania o ranking krajów i wartości liczbowe.\n\nOd teraz możesz typować nie tylko zwycięzców, ale też wyniki i klasyfikacje medalowe.',
        image_url: null,
        status: 'published',
        published_at: '2026-09-02T12:00:00Z',
        updated_at: '2026-09-02T12:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 3,
        slug: 'mistrzostwa-europy-typer',
        title: 'Mistrzostwa Europy w Typerze',
        excerpt: 'Pytania do mistrzostw Europy są już dostępne.',
        content:
            'Pytania do mistrzostw Europy są już dostępne.\n\nTypowanie zamyka się na godzinę przed pierwszą konkurencją.',
        image_url: '/circles.svg',
        status: 'published',
        published_at: '2026-07-20T08:00:00Z',
        updated_at: '2026-07-22T16:30:00Z',
        author_name: 'Redakcja',
        calendar_event_id: 5,
    },
    {
        id: 2,
        slug: 'regulamin-i-polityka-prywatnosci',
        title: 'Regulamin i polityka prywatności',
        excerpt: 'Opublikowaliśmy regulamin serwisu oraz politykę prywatności.',
        content:
            'Opublikowaliśmy regulamin serwisu oraz politykę prywatności.\n\nZnajdziesz je w stopce strony.',
        image_url: null,
        status: 'published',
        published_at: '2026-06-10T14:00:00Z',
        updated_at: '2026-06-10T14:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 1,
        slug: 'witamy-w-lekkoatletawce',
        title: 'Witamy w Lekkoatletawce!',
        excerpt:
            'Ruszamy! Typuj wyniki zawodów lekkoatletycznych i rywalizuj ze znajomymi.',
        content:
            'Ruszamy!\n\nTypuj wyniki zawodów lekkoatletycznych i rywalizuj ze znajomymi.',
        image_url: '/track.svg',
        status: 'published',
        published_at: '2026-05-01T10:00:00Z',
        updated_at: '2026-05-01T10:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
];

/** Mirrors the validation we expect from the backend. */
export function mockValidateNews(input: NewsInput): ValidationApiError | null {
    if (!input.title.trim())
        return mockValidationError(
            'title',
            ValidationErrorDetailsType.Required
        );
    if (!input.content.trim())
        return mockValidationError(
            'content',
            ValidationErrorDetailsType.Required
        );
    return null;
}

export function uniqueSlug(title: string, excludeId?: number): string {
    const base = slugify(title) || 'wpis';
    let slug = base;
    for (
        let i = 2;
        mockNews.some((n) => n.slug === slug && n.id !== excludeId);
        i++
    )
        slug = `${base}-${i}`;
    return slug;
}
