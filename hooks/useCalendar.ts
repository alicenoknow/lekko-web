import { useQuery } from '@tanstack/react-query';
import { fetchCalendarEvents } from '@/lib/api/calendar';
import { CalendarParams } from '@/types/calendar';

export function useCalendarEvents(params: CalendarParams = {}) {
    return useQuery({
        queryKey: ['calendar', params.from ?? null, params.to ?? null],
        queryFn: () => fetchCalendarEvents(params),
        staleTime: 10 * 60 * 1000,
    });
}
