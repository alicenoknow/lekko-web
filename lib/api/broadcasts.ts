import axios from 'axios';
import {
    Broadcast,
    BroadcastInput,
    BroadcastsData,
    BroadcastsParams,
} from '@/types/broadcasts';
import { ValidationErrorDetailsType } from '@/types/errors';
import { warsawDate } from '@/lib/broadcasts';
import {
    apiRequest,
    EmptyResponse,
    getAuthConfig,
    handleError,
} from './common';
import {
    mockDelay,
    mockNotFoundError,
    mockValidationError,
    nextId,
    USE_MOCK_API,
} from './mocks';
import { currentMockBroadcasts, mockBroadcastStore } from './mocks/broadcasts';
import { mockCalendarEvents } from './mocks/calendar';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

/**
 * Broadcasts starting within the bounds (Polish calendar dates), ordered by
 * `starts_at`; not paginated. Times come back in UTC.
 */
export async function fetchBroadcasts(
    params: BroadcastsParams = {}
): Promise<BroadcastsData> {
    if (USE_MOCK_API) return mockDelay(filterMockBroadcasts(params), 0);

    return apiRequest<BroadcastsData>(() =>
        axios.get(`${API_URL}/api/v1/broadcasts`, { params })
    );
}

/** Compares Polish calendar dates; any time part on the bounds is ignored. */
export function filterMockBroadcasts(
    { from, to, calendar_event_id }: BroadcastsParams,
    today?: string
): BroadcastsData {
    const fromDate = from?.slice(0, 10);
    const toDate = to?.slice(0, 10);
    const data = currentMockBroadcasts(today).filter((b) => {
        const date = warsawDate(b.starts_at);
        return (
            (!fromDate || date >= fromDate) &&
            (!toDate || date <= toDate) &&
            (calendar_event_id === undefined ||
                b.calendar_event_id === calendar_event_id)
        );
    });
    return { data };
}

function pickBroadcastInput(input: BroadcastInput): BroadcastInput {
    return {
        channel: input.channel,
        starts_at: input.starts_at,
        ends_at: input.ends_at,
        url: input.url,
        note: input.note,
    };
}

function mockValidateBroadcast(input: BroadcastInput) {
    if (!input.channel.trim())
        return mockValidationError(
            'channel',
            ValidationErrorDetailsType.Required
        );
    if (isNaN(Date.parse(input.starts_at)))
        return mockValidationError(
            'starts_at',
            ValidationErrorDetailsType.Required
        );
    if (
        input.ends_at &&
        Date.parse(input.ends_at) < Date.parse(input.starts_at)
    )
        return mockValidationError('ends_at', ValidationErrorDetailsType.Gte);
    return null;
}

function findMockBroadcast(id: number) {
    const broadcast = mockBroadcastStore().find((b) => b.id === id);
    if (!broadcast) throw handleError(mockNotFoundError());
    return broadcast;
}

/** Adds a broadcast to a calendar event. */
export async function createBroadcast(
    calendarEventId: number,
    input: BroadcastInput,
    token: string
): Promise<Broadcast> {
    if (USE_MOCK_API) {
        const error = mockValidateBroadcast(input);
        if (error) throw handleError(error);
        const event = mockCalendarEvents.find((e) => e.id === calendarEventId);
        if (!event) throw handleError(mockNotFoundError());
        const store = mockBroadcastStore();
        const broadcast = {
            ...pickBroadcastInput(input),
            id: nextId(store),
            calendar_event_id: event.id,
            event: {
                id: event.id,
                slug: event.slug,
                name: event.name,
                location: event.location,
            },
        };
        store.push(broadcast);
        return mockDelay({ ...broadcast });
    }

    return apiRequest<Broadcast>(() =>
        axios.post(
            `${API_URL}/api/v1/calendar/${calendarEventId}/broadcasts`,
            input,
            getAuthConfig(token)
        )
    );
}

export async function updateBroadcast(
    id: number,
    input: BroadcastInput,
    token: string
): Promise<Broadcast> {
    if (USE_MOCK_API) {
        const error = mockValidateBroadcast(input);
        if (error) throw handleError(error);
        const broadcast = Object.assign(
            findMockBroadcast(id),
            pickBroadcastInput(input)
        );
        return mockDelay({ ...broadcast });
    }

    return apiRequest<Broadcast>(() =>
        axios.put(
            `${API_URL}/api/v1/broadcasts/${id}`,
            input,
            getAuthConfig(token)
        )
    );
}

export async function deleteBroadcast(
    id: number,
    token: string
): Promise<EmptyResponse> {
    if (USE_MOCK_API) {
        const store = mockBroadcastStore();
        store.splice(store.indexOf(findMockBroadcast(id)), 1);
        return mockDelay({});
    }

    return apiRequest<EmptyResponse>(() =>
        axios.delete(`${API_URL}/api/v1/broadcasts/${id}`, getAuthConfig(token))
    );
}
