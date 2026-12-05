import axios from 'axios';
import { CalendarData, CalendarParams } from '@/types/calendar';
import { handleError, isApiError } from './common';
import { mockDelay, USE_MOCK_API } from './mocks';
import { mockCalendarEvents } from './mocks/calendar';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export async function fetchCalendarEvents(
    params: CalendarParams = {}
): Promise<CalendarData> {
    if (USE_MOCK_API) {
        const data = mockCalendarEvents.filter(
            (e) =>
                (!params.from || (e.end_date ?? e.start_date) >= params.from) &&
                (!params.to || e.start_date <= params.to)
        );
        return mockDelay({ data });
    }

    const res = await axios.get(`${API_URL}/api/v1/calendar`, { params });
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}
