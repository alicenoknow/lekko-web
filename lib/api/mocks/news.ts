import { NewsPost } from '@/types/news';

export const mockNews: NewsPost[] = [
    {
        id: 6,
        slug: 'startuje-typer-sezonu-halowego',
        title: 'Startuje typer sezonu halowego',
        excerpt:
            'Sezon halowy tuż-tuż, a wraz z nim nowe wydarzenia w Typerze. Sprawdź, co przygotowaliśmy.',
        content:
            'Sezon halowy tuż-tuż, a wraz z nim nowe wydarzenia w Typerze.\n\nW najbliższych tygodniach dodamy pytania do wszystkich najważniejszych mityngów halowych. Punkty zdobyte w sezonie halowym liczą się do klasyfikacji generalnej.\n\nPowodzenia!',
        image_url: '/track.svg',
        published_at: '2026-12-01T10:00:00Z',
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
        published_at: '2026-10-15T09:30:00Z',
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
        published_at: '2026-09-02T12:00:00Z',
    },
    {
        id: 3,
        slug: 'mistrzostwa-europy-typer',
        title: 'Mistrzostwa Europy w Typerze',
        excerpt: 'Pytania do mistrzostw Europy są już dostępne.',
        content:
            'Pytania do mistrzostw Europy są już dostępne.\n\nTypowanie zamyka się na godzinę przed pierwszą konkurencją.',
        image_url: '/circles.svg',
        published_at: '2026-07-20T08:00:00Z',
    },
    {
        id: 2,
        slug: 'regulamin-i-polityka-prywatnosci',
        title: 'Regulamin i polityka prywatności',
        excerpt: 'Opublikowaliśmy regulamin serwisu oraz politykę prywatności.',
        content:
            'Opublikowaliśmy regulamin serwisu oraz politykę prywatności.\n\nZnajdziesz je w stopce strony.',
        image_url: null,
        published_at: '2026-06-10T14:00:00Z',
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
        published_at: '2026-05-01T10:00:00Z',
    },
];
