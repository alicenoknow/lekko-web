import axios from 'axios';
import {
    CalendarData,
    CalendarEvent,
    CalendarEventDetails,
    CalendarEventInput,
    CalendarParams,
} from '@/types/calendar';
import {
    apiRequest,
    EmptyResponse,
    getAuthConfig,
    handleError,
} from './common';
import { mockDelay, mockNotFoundError, nextId, USE_MOCK_API } from './mocks';
import { mockBroadcastStore } from './mocks/broadcasts';
import {
    mockCalendarEvents,
    mockValidateCalendarEvent,
    uniqueEventSlug,
} from './mocks/calendar';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

/** Every event overlapping the bounds; the backend does not paginate it. */
export async function fetchCalendarEvents(
    params: CalendarParams = {}
): Promise<CalendarData> {
    if (USE_MOCK_API) return mockDelay(filterMockEvents(params));

    return apiRequest<CalendarData>(() =>
        axios.get(`${API_URL}/api/v1/calendar`, { params })
    );
}

/** One event with its broadcasts; `idOrSlug` is the numeric id or the slug. */
export async function fetchCalendarEventById(
    idOrSlug: number | string
): Promise<CalendarEventDetails> {
    if (USE_MOCK_API) {
        const event =
            typeof idOrSlug === 'number' || /^\d+$/.test(idOrSlug)
                ? findMock(Number(idOrSlug))
                : mockCalendarEvents.find((e) => e.slug === idOrSlug);
        if (!event) throw handleError(mockNotFoundError());
        const broadcasts = mockBroadcastStore()
            .filter((b) => b.calendar_event_id === event.id)
            .sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at))
            .map(({ event: _event, ...broadcast }) => broadcast);
        return mockDelay({ ...event, broadcasts });
    }

    return apiRequest<CalendarEventDetails>(() =>
        axios.get(`${API_URL}/api/v1/calendar/${encodeURIComponent(idOrSlug)}`)
    );
}

export async function createCalendarEvent(
    input: CalendarEventInput,
    token: string
): Promise<CalendarEvent> {
    if (USE_MOCK_API) {
        const error = mockValidateCalendarEvent(input);
        if (error) throw handleError(error);
        const event: CalendarEvent = {
            ...pickCalendarInput(input),
            id: nextId(mockCalendarEvents),
            slug: uniqueEventSlug(input.name, input.start_date),
        };
        mockCalendarEvents.push(event);
        return mockDelay({ ...event });
    }

    return apiRequest<CalendarEvent>(() =>
        axios.post(`${API_URL}/api/v1/calendar`, input, getAuthConfig(token))
    );
}

export async function updateCalendarEvent(
    id: number,
    input: CalendarEventInput,
    token: string
): Promise<CalendarEvent> {
    if (USE_MOCK_API) {
        const error = mockValidateCalendarEvent(input);
        if (error) throw handleError(error);
        // Like the backend: the slug is assigned once, on create.
        const event = Object.assign(findMock(id), pickCalendarInput(input));
        return mockDelay({ ...event });
    }

    return apiRequest<CalendarEvent>(() =>
        axios.put(
            `${API_URL}/api/v1/calendar/${id}`,
            input,
            getAuthConfig(token)
        )
    );
}

export async function deleteCalendarEvent(
    id: number,
    token: string
): Promise<EmptyResponse> {
    if (USE_MOCK_API) {
        mockCalendarEvents.splice(mockCalendarEvents.indexOf(findMock(id)), 1);
        return mockDelay({});
    }

    return apiRequest<EmptyResponse>(() =>
        axios.delete(`${API_URL}/api/v1/calendar/${id}`, getAuthConfig(token))
    );
}

function findMock(id: number): CalendarEvent {
    const event = mockCalendarEvents.find((e) => e.id === id);
    if (!event) throw handleError(mockNotFoundError());
    return event;
}

function pickCalendarInput(input: CalendarEventInput): CalendarEventInput {
    const {
        name,
        start_date,
        end_date,
        location,
        country,
        category,
        details_url,
        results_url,
        environment,
        tier,
        lekko_competition_slugs,
        medal_note,
    } = input;
    return {
        name,
        start_date,
        end_date,
        location,
        country,
        category,
        details_url,
        results_url,
        environment,
        tier,
        lekko_competition_slugs: [...lekko_competition_slugs],
        medal_note,
    };
}

/** Compares date-only strings; any time part on the bounds is ignored. */
export function filterMockEvents({ from, to }: CalendarParams): CalendarData {
    const fromDate = from?.slice(0, 10);
    const toDate = to?.slice(0, 10);
    const data = mockCalendarEvents.filter(
        (e) =>
            (!fromDate || (e.end_date ?? e.start_date) >= fromDate) &&
            (!toDate || e.start_date <= toDate)
    );
    return { data: data.map((e) => ({ ...e })) };
}
