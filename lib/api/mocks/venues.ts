import { Venue } from '@/types/venues';

const PHOTO_AUTHOR = 'Lekkoatletawka (grafika zastępcza)';
const PHOTO_LICENCE = 'CC0 1.0';

// Placeholder content: descriptions are short and the photos are generated
// graphics, not pictures of the real stadiums.
export const mockVenues: Venue[] = [
    {
        id: 1,
        slug: 'stadion-slaski',
        name: 'Stadion Śląski',
        city: 'Chorzów',
        description:
            'Największy stadion lekkoatletyczny w Polsce, nazywany Kotłem Czarownic. Co roku gości Memoriał Kamili Skolimowskiej.\n\nNiebieska bieżnia i pojemne trybuny sprawiają, że to tutaj odbywają się największe mityngi w kraju.',
        photo_url: '/mock/venues/stadion-slaski.svg',
        photo_author: PHOTO_AUTHOR,
        photo_licence: PHOTO_LICENCE,
        lekko_city: 'Chorzów',
    },
    {
        id: 2,
        slug: 'stadion-im-zdzislawa-krzyszkowiaka',
        name: 'Stadion im. Zdzisława Krzyszkowiaka',
        city: 'Bydgoszcz',
        description:
            'Stadion Zawiszy Bydgoszcz, od lat jedna z najważniejszych aren polskiej lekkoatletyki. Gościł mistrzostwa Polski oraz międzynarodowe imprezy juniorskie i młodzieżowe.',
        photo_url: '/mock/venues/stadion-im-zdzislawa-krzyszkowiaka.svg',
        photo_author: PHOTO_AUTHOR,
        photo_licence: PHOTO_LICENCE,
        lekko_city: 'Bydgoszcz',
    },
    {
        id: 3,
        slug: 'arena-torun',
        name: 'Arena Toruń',
        city: 'Toruń',
        description:
            'Hala z sześciotorową bieżnią okrężną, gospodarz halowych mistrzostw Polski i mityngu Copernicus Cup.',
        photo_url: '/mock/venues/arena-torun.svg',
        photo_author: PHOTO_AUTHOR,
        photo_licence: PHOTO_LICENCE,
        lekko_city: 'Toruń',
    },
    {
        id: 4,
        slug: 'stadion-lekkoatletyczny-bialystok',
        name: 'Stadion Lekkoatletyczny w Białymstoku',
        city: 'Białystok',
        description:
            'Kameralny stadion lekkoatletyczny na Podlasiu. Dla tego obiektu nie mamy jeszcze statystyk miasta.',
        photo_url: null,
        photo_author: null,
        photo_licence: null,
        lekko_city: null,
    },
];
