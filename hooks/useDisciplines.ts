import { useQuery } from '@tanstack/react-query';
import { getErrorMessage } from '@/lib/api/common';
import {
    createDiscipline,
    deleteDiscipline,
    fetchDisciplineById,
    fetchDisciplines,
    updateDiscipline,
} from '@/lib/api/disciplines';
import { queryClient } from '@/context/QueryProvider';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import { useMutationWithError } from '@/hooks/useMutationWithError';
import { Discipline, DisciplineInput } from '@/types/disciplines';
import { txt } from '@/nls/texts';

export function useDisciplines() {
    const { token } = useAuthenticatedUser();
    return useQuery({
        queryKey: ['disciplines'],
        queryFn: () => fetchDisciplines(token),
        staleTime: 60 * 60 * 1000,
    });
}

export function useDiscipline(id: number) {
    const { token } = useAuthenticatedUser();
    return useQuery({
        queryKey: ['disciplines', id],
        queryFn: () => fetchDisciplineById(token, id),
        enabled: !!id,
    });
}

const invalidateDisciplines = () =>
    queryClient.invalidateQueries({ queryKey: ['disciplines'] });

export function useSaveDiscipline(onSaved?: (discipline: Discipline) => void) {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: ({ id, input }: { id?: number; input: DisciplineInput }) =>
            id
                ? updateDiscipline(id, input, token)
                : createDiscipline(input, token),
        onSuccess: (discipline) => {
            void invalidateDisciplines();
            onSaved?.(discipline);
        },
        errorMessage: (e) =>
            getErrorMessage(e, txt.admin.disciplines.saveError),
        errorLogMessage: 'Save discipline error',
    });
}

export function useDeleteDiscipline() {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: (id: number) => deleteDiscipline(id, token),
        onSuccess: invalidateDisciplines,
        errorMessage: (e) =>
            getErrorMessage(e, txt.admin.disciplines.deleteError),
        errorLogMessage: 'Delete discipline error',
    });
}
