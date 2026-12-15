import { useQuery } from '@tanstack/react-query';
import {
    createCalendarEvent,
    deleteCalendarEvent,
    fetchCalendarEventById,
    fetchCalendarEvents,
    updateCalendarEvent,
} from '@/lib/api/calendar';
import { getErrorMessage } from '@/lib/api/common';
import { queryClient } from '@/context/QueryProvider';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import { useMutationWithError } from '@/hooks/useMutationWithError';
import {
    CalendarEvent,
    CalendarEventDetails,
    CalendarEventInput,
    CalendarParams,
} from '@/types/calendar';
import { txt } from '@/nls/texts';

export function useCalendarEvents(params: CalendarParams = {}) {
    return useQuery({
        queryKey: ['calendar', params.from ?? null, params.to ?? null],
        queryFn: () => fetchCalendarEvents(params),
        staleTime: 10 * 60 * 1000,
    });
}

/** The event with its broadcasts. */
export function useCalendarEvent(id: number) {
    return useQuery({
        queryKey: ['calendar', 'event', id],
        queryFn: () => fetchCalendarEventById(id),
        enabled: Number.isInteger(id) && id > 0,
    });
}

// Every calendar query key starts with 'calendar'.
const invalidateCalendar = () =>
    queryClient.invalidateQueries({ queryKey: ['calendar'] });

export function useSaveCalendarEvent(onSaved?: (event: CalendarEvent) => void) {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: ({
            id,
            input,
        }: {
            id?: number;
            input: CalendarEventInput;
        }) =>
            id
                ? updateCalendarEvent(id, input, token)
                : createCalendarEvent(input, token),
        onSuccess: (event) => {
            // Use the response as is: the backend assigns the slug on create
            // and keeps it on updates.
            // The write endpoints answer without `broadcasts`.
            queryClient.setQueryData<CalendarEventDetails>(
                ['calendar', 'event', event.id],
                (old) => old && { ...old, ...event }
            );
            void invalidateCalendar();
            onSaved?.(event);
        },
        errorMessage: (e) => getErrorMessage(e, txt.admin.calendar.saveError),
        errorLogMessage: 'Save calendar event error',
    });
}

export function useDeleteCalendarEvent() {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: (id: number) => deleteCalendarEvent(id, token),
        onSuccess: invalidateCalendar,
        errorMessage: (e) => getErrorMessage(e, txt.admin.calendar.deleteError),
        errorLogMessage: 'Delete calendar event error',
    });
}
