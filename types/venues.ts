export interface Venue {
    id: number;
    slug: string;
    name: string;
    city: string;
    description: string;
    photo_url: string | null;
    photo_author: string | null;
    photo_licence: string | null;
    /** lekko keys venue statistics by city, not by stadium. */
    lekko_city: string | null;
}

export type VenueListItem = Omit<Venue, 'description'>;

export interface VenuesData {
    data: readonly VenueListItem[];
}
