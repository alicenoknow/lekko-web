import axios from 'axios';
import { BroadcastsData, BroadcastsParams } from '@/types/broadcasts';
import { warsawDate } from '@/lib/broadcasts';
import { apiRequest } from './common';
import { mockDelay, USE_MOCK_API } from './mocks';
import { buildMockBroadcasts } from './mocks/broadcasts';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

/** Broadcasts starting within the bounds, ordered by `starts_at`. */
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
    { from, to }: BroadcastsParams,
    today?: string
): BroadcastsData {
    const fromDate = from?.slice(0, 10);
    const toDate = to?.slice(0, 10);
    const data = buildMockBroadcasts(today).filter((b) => {
        const date = warsawDate(b.starts_at);
        return (!fromDate || date >= fromDate) && (!toDate || date <= toDate);
    });
    return { data };
}
