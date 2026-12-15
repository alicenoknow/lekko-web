import { NEWS_CATEGORIES, NewsInput, NewsPost } from '@/types/news';
import { ValidationApiError, ValidationErrorDetailsType } from '@/types/errors';
import { slugify } from '@/lib/news';
import { mockValidationError } from '.';

export const mockNews: NewsPost[] = [
    {
        id: 17,
        slug: 'podsumowanie-tygodnia-50',
        title: 'Podsumowanie tygodnia: przełaje i pierwsze starty w hali',
        excerpt:
            'Mistrzostwa Europy w przełajach za nami, a hale powoli otwierają sezon. Zbieramy najważniejsze wydarzenia tygodnia.',
        content:
            'Mistrzostwa Europy w biegach przełajowych zamknęły jesienną część sezonu.\n\nW halach odbyły się pierwsze sprawdziany. Na wyniki z czołówki list trzeba jeszcze poczekać, ale kalendarz na styczeń i luty jest już pełny.\n\nW przyszłym tygodniu zapowiedź sezonu halowego i terminarz transmisji.',
        image_url: '/track.svg',
        category: 'podsumowanie',
        status: 'published',
        published_at: '2026-12-14T08:00:00Z',
        updated_at: '2026-12-14T08:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: 8,
    },
    {
        id: 16,
        slug: 'gdzie-ogladac-sezon-halowy',
        title: 'Gdzie oglądać sezon halowy',
        excerpt:
            'Zbieramy w jednym miejscu stacje i platformy, które pokażą halowe mityngi. Listę będziemy uzupełniać.',
        content:
            'Sezon halowy to kilka tygodni mityngów niemal dzień po dniu.\n\nAktualne godziny i kanały znajdziesz w dziale Transmisje. Podajemy je w czasie polskim.',
        image_url: null,
        category: 'transmisje',
        status: 'published',
        published_at: '2026-12-12T10:00:00Z',
        updated_at: '2026-12-12T10:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 15,
        slug: 'rozmowa-o-treningu-zimowym',
        title: 'Zima to czas na pracę, której latem nie widać',
        excerpt:
            'Rozmowa z trenerem grupy sprinterskiej o tym, jak wygląda przygotowanie do sezonu halowego.',
        content:
            'O czym myśli trener w grudniu? Przede wszystkim o zdrowiu zawodników.\n\nRozmawiamy o objętości treningu, pierwszych startach kontrolnych i o tym, dlaczego nie każdy powinien biegać w hali.',
        image_url: null,
        category: 'rozmowa',
        status: 'published',
        published_at: '2026-12-09T09:00:00Z',
        updated_at: '2026-12-09T09:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 14,
        slug: 'wywiad-debiut-w-kadrze',
        title: 'Debiut w kadrze smakuje inaczej, niż się spodziewałam',
        excerpt:
            'Wywiad z młodą wieloboistką po pierwszym sezonie w seniorskiej reprezentacji.',
        content:
            'Pierwszy sezon wśród seniorek to zderzenie z innym tempem zawodów.\n\nPytamy o najtrudniejszy moment roku, plany na zimę i cele na sezon letni.',
        image_url: '/rings.svg',
        category: 'wywiad',
        status: 'published',
        published_at: '2026-12-05T09:00:00Z',
        updated_at: '2026-12-05T09:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 13,
        slug: 'felieton-po-co-nam-hala',
        title: 'Po co nam hala?',
        excerpt:
            'Felieton o tym, dlaczego sezon halowy przestał być tylko przystankiem w drodze do lata.',
        content:
            'Jeszcze niedawno hala była dodatkiem do sezonu letniego.\n\nDziś ma własne gwiazdy, własny cykl mityngów i kibiców, którzy czekają na nią cały rok.',
        image_url: null,
        category: 'felieton',
        status: 'published',
        published_at: '2026-11-28T09:00:00Z',
        updated_at: '2026-11-28T09:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 12,
        slug: 'gry-lekkoatletyczne-na-zime',
        title: 'Lekkoatletyka na ekranie: w co zagrać zimą',
        excerpt:
            'Przegląd gier, w których można pobiec sprint albo rzucić młotem bez wychodzenia z domu.',
        content:
            'Gry sportowe rzadko stawiają na lekkoatletykę, ale kilka tytułów warto znać.\n\nSprawdziliśmy, które z nich nadają się na wieczór ze znajomymi.',
        image_url: null,
        category: 'gra',
        status: 'published',
        published_at: '2026-11-20T09:00:00Z',
        updated_at: '2026-11-20T09:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 11,
        slug: 'ksiazki-o-bieganiu-na-prezent',
        title: 'Książki o bieganiu, które warto dać w prezencie',
        excerpt:
            'Biografie, reportaże i poradniki. Wybraliśmy pozycje dla kibica i dla biegacza.',
        content:
            'Dobra książka sportowa broni się także wtedy, gdy zna się wynik.\n\nPolecamy kilka tytułów na długie zimowe wieczory.',
        image_url: null,
        category: 'ksiazka',
        status: 'published',
        published_at: '2026-11-12T09:00:00Z',
        updated_at: '2026-11-12T09:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 10,
        slug: 'filmy-o-lekkoatletyce',
        title: 'Filmy o lekkoatletyce na wolny wieczór',
        excerpt:
            'Dokumenty i fabuły, w których bieżnia gra główną rolę.',
        content:
            'Kino lubi sport, bo sport sam pisze scenariusze.\n\nZebraliśmy filmy, do których wracamy najchętniej.',
        image_url: null,
        category: 'film',
        status: 'published',
        published_at: '2026-11-03T09:00:00Z',
        updated_at: '2026-11-03T09:00:00Z',
        author_name: 'Redakcja',
        calendar_event_id: null,
    },
    {
        id: 7,
        slug: 'kalendarz-sezonu-2027',
        title: 'Kalendarz sezonu 2027',
        excerpt: 'Pełny kalendarz startów na sezon 2027 już wkrótce.',
        content:
            'Pracujemy nad pełnym kalendarzem startów na sezon 2027.\n\nSzczegóły wkrótce.',
        image_url: null,
        category: 'zapowiedz',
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
        category: 'zapowiedz',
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
        category: 'podsumowanie',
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
        category: 'inne',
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
        category: 'zapowiedz',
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
        category: 'inne',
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
        category: 'inne',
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
    if (!NEWS_CATEGORIES.includes(input.category))
        return mockValidationError(
            'category',
            ValidationErrorDetailsType.OneOf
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
