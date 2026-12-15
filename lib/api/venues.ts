import axios from 'axios';
import { ValidationErrorDetailsType } from '@/types/errors';
import { Venue, VenueInput, VenuesData } from '@/types/venues';
import { slugify } from '@/lib/news';
import {
    apiRequest,
    EmptyResponse,
    getAuthConfig,
    handleError,
    isNotFoundResponse,
} from './common';
import {
    mockDelay,
    mockNotFoundError,
    mockValidationError,
    nextId,
    USE_MOCK_API,
} from './mocks';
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
                if (isNotFoundResponse(error))
                    throw new VenueNotFoundError(slug);
                throw error;
            })
    );
}

function pickVenueInput(input: VenueInput): VenueInput {
    return {
        name: input.name,
        city: input.city,
        description: input.description,
        photo_url: input.photo_url,
        photo_author: input.photo_author,
        photo_licence: input.photo_licence,
        lekko_city: input.lekko_city,
    };
}

function mockValidateVenue(input: VenueInput) {
    for (const field of ['name', 'city'] as const) {
        if (!input[field].trim())
            return mockValidationError(
                field,
                ValidationErrorDetailsType.Required
            );
    }
    return null;
}

function findMockVenue(id: number): Venue {
    const venue = mockVenues.find((v) => v.id === id);
    if (!venue) throw handleError(mockNotFoundError());
    return venue;
}

function uniqueVenueSlug(name: string, excludeId?: number): string {
    const base = slugify(name) || 'obiekt';
    let slug = base;
    for (
        let n = 2;
        mockVenues.some((v) => v.slug === slug && v.id !== excludeId);
        n++
    )
        slug = `${base}-${n}`;
    return slug;
}

export async function createVenue(
    input: VenueInput,
    token: string
): Promise<Venue> {
    if (USE_MOCK_API) {
        const error = mockValidateVenue(input);
        if (error) throw handleError(error);
        const venue: Venue = {
            ...pickVenueInput(input),
            id: nextId(mockVenues),
            slug: uniqueVenueSlug(input.name),
        };
        mockVenues.push(venue);
        return mockDelay({ ...venue });
    }

    return apiRequest<Venue>(() =>
        axios.post(`${API_URL}/api/v1/venues`, input, getAuthConfig(token))
    );
}

export async function updateVenue(
    id: number,
    input: VenueInput,
    token: string
): Promise<Venue> {
    if (USE_MOCK_API) {
        const error = mockValidateVenue(input);
        if (error) throw handleError(error);
        // The slug stays: it is the public address of the venue.
        const venue = Object.assign(findMockVenue(id), pickVenueInput(input));
        return mockDelay({ ...venue });
    }

    return apiRequest<Venue>(() =>
        axios.put(`${API_URL}/api/v1/venues/${id}`, input, getAuthConfig(token))
    );
}

export async function deleteVenue(
    id: number,
    token: string
): Promise<EmptyResponse> {
    if (USE_MOCK_API) {
        mockVenues.splice(mockVenues.indexOf(findMockVenue(id)), 1);
        return mockDelay({});
    }

    return apiRequest<EmptyResponse>(() =>
        axios.delete(`${API_URL}/api/v1/venues/${id}`, getAuthConfig(token))
    );
}
