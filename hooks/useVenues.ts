import { useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/lib/api/common';
import {
    createVenue,
    deleteVenue,
    fetchVenueBySlug,
    fetchVenues,
    updateVenue,
} from '@/lib/api/venues';
import { queryClient } from '@/context/QueryProvider';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import { useMutationWithError } from '@/hooks/useMutationWithError';
import { Venue, VenueInput } from '@/types/venues';
import { txt } from '@/nls/texts';

export function useVenues() {
    return useQuery({
        queryKey: ['venues'],
        queryFn: fetchVenues,
        staleTime: 60 * 1000,
    });
}

export function useVenue(slug: string) {
    return useQuery({
        queryKey: ['venues', 'slug', slug],
        queryFn: () => fetchVenueBySlug(slug),
        enabled: !!slug,
    });
}

const invalidateVenues = () =>
    queryClient.invalidateQueries({ queryKey: ['venues'] });

export function useSaveVenue(onSaved?: (venue: Venue) => void) {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: ({ id, input }: { id?: number; input: VenueInput }) =>
            id ? updateVenue(id, input, token) : createVenue(input, token),
        onSuccess: (venue) => {
            // The slug in the response is the venue's address; it is assigned
            // once by the backend and never follows later renames.
            queryClient.setQueryData(['venues', 'slug', venue.slug], venue);
            void invalidateVenues();
            onSaved?.(venue);
        },
        errorMessage: (e) => getErrorMessage(e, txt.admin.venues.saveError),
        errorLogMessage: 'Save venue error',
    });
}

export function useDeleteVenue() {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: (id: number) => deleteVenue(id, token),
        onSuccess: invalidateVenues,
        errorMessage: (e) => getErrorMessage(e, txt.admin.venues.deleteError),
        errorLogMessage: 'Delete venue error',
    });
}
