import { useQuery } from '@tanstack/react-query';
import {
    createBroadcast,
    deleteBroadcast,
    fetchBroadcasts,
    updateBroadcast,
} from '@/lib/api/broadcasts';
import { getErrorMessage } from '@/lib/api/common';
import { queryClient } from '@/context/QueryProvider';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import { useMutationWithError } from '@/hooks/useMutationWithError';
import { BroadcastInput, BroadcastsParams } from '@/types/broadcasts';
import { txt } from '@/nls/texts';

export function useBroadcasts(params: BroadcastsParams = {}) {
    return useQuery({
        queryKey: [
            'broadcasts',
            params.from ?? null,
            params.to ?? null,
            params.calendar_event_id ?? null,
        ],
        queryFn: () => fetchBroadcasts(params),
        staleTime: 60 * 1000,
    });
}

// Calendar event details carry their broadcasts too.
const invalidateBroadcasts = () =>
    Promise.all([
        queryClient.invalidateQueries({ queryKey: ['broadcasts'] }),
        queryClient.invalidateQueries({ queryKey: ['calendar', 'event'] }),
    ]);

/** Creates a broadcast for `calendarEventId`, or updates the one with `id`. */
export function useSaveBroadcast(
    calendarEventId: number,
    onSaved?: () => void
) {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: ({ id, input }: { id?: number; input: BroadcastInput }) =>
            id
                ? updateBroadcast(id, input, token)
                : createBroadcast(calendarEventId, input, token),
        onSuccess: () => {
            void invalidateBroadcasts();
            onSaved?.();
        },
        errorMessage: (e) => getErrorMessage(e, txt.admin.broadcasts.saveError),
        errorLogMessage: 'Save broadcast error',
    });
}

export function useDeleteBroadcast() {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: (id: number) => deleteBroadcast(id, token),
        onSuccess: invalidateBroadcasts,
        errorMessage: (e) =>
            getErrorMessage(e, txt.admin.broadcasts.deleteError),
        errorLogMessage: 'Delete broadcast error',
    });
}
