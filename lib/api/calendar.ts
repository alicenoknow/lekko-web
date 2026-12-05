import axios from 'axios';
import { CalendarData, CalendarParams } from '@/types/calendar';
import { handleError, isApiError } from './common';
import { mockDelay, USE_MOCK_API } from './mocks';
import { mockCalendarEvents } from './mocks/calendar';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export async function fetchCalendarEvents(
    params: CalendarParams = {}
): Promise<CalendarData> {
    if (USE_MOCK_API) return mockDelay(filterMockEvents(params));

    const res = await axios.get(`${API_URL}/api/v1/calendar`, { params });
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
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
    return { data };
}
