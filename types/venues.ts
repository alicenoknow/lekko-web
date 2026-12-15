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
    created_at?: string;
    updated_at?: string;
}

export type VenueListItem = Omit<Venue, 'description'>;

export interface VenuesData {
    data: readonly VenueListItem[];
}

/** Body of the venue write endpoints; the backend derives the slug once. */
export type VenueInput = Omit<
    Venue,
    'id' | 'slug' | 'created_at' | 'updated_at'
>;
