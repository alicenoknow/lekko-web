import axios from 'axios';
import { Venue, VenuesData } from '@/types/venues';
import { apiRequest } from './common';
import { mockDelay, USE_MOCK_API } from './mocks';
import { mockVenues } from './mocks/venues';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export class VenueNotFoundError extends Error {
    constructor(slug: string) {
        super(`Venue not found: ${slug}`);
        this.name = 'VenueNotFoundError';
    }
}

export async function fetchVenues(): Promise<VenuesData> {
    if (USE_MOCK_API)
        return mockDelay(
            {
                data: mockVenues.map(
                    ({ description: _description, ...venue }) => venue
                ),
            },
            0
        );

    return apiRequest<VenuesData>(() => axios.get(`${API_URL}/api/v1/venues`));
}

export async function fetchVenueBySlug(slug: string): Promise<Venue> {
    if (USE_MOCK_API) {
        const venue = mockVenues.find((v) => v.slug === slug);
        if (!venue) throw new VenueNotFoundError(slug);
        return mockDelay({ ...venue }, 0);
    }

    // Checked before `apiRequest` turns the error body into a message.
    return apiRequest<Venue>(() =>
        axios
            .get(`${API_URL}/api/v1/venues/${encodeURIComponent(slug)}`)
            .catch((error: unknown) => {
                if (axios.isAxiosError(error) && error.response?.status === 404)
                    throw new VenueNotFoundError(slug);
                throw error;
            })
    );
}
