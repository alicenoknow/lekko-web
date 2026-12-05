import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
    createNews,
    deleteNews,
    fetchAdminNews,
    fetchAdminNewsById,
    fetchNews,
    fetchNewsBySlug,
    NewsNotFoundError,
    setNewsStatus,
    updateNews,
} from '@/lib/api/news';
import { getErrorMessage } from '@/lib/api/common';
import { queryClient } from '@/context/QueryProvider';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import { useMutationWithError } from '@/hooks/useMutationWithError';
import { NewsInput, NewsPost, NewsStatus } from '@/types/news';
import { txt } from '@/nls/texts';

export function useNews(page = 1) {
    return useQuery({
        queryKey: ['news', page],
        queryFn: () => fetchNews(page),
        staleTime: 5 * 60 * 1000,
        placeholderData: keepPreviousData,
    });
}

export function useNewsPost(slug: string) {
    return useQuery({
        queryKey: ['news', 'post', slug],
        queryFn: () => fetchNewsBySlug(slug),
        enabled: !!slug,
        retry: (failureCount, error) =>
            !(error instanceof NewsNotFoundError) && failureCount < 1,
        staleTime: 5 * 60 * 1000,
    });
}

export function useAdminNews(page = 1) {
    const { token } = useAuthenticatedUser();
    return useQuery({
        queryKey: ['news', 'admin', page],
        queryFn: () => fetchAdminNews(token, page),
        placeholderData: keepPreviousData,
    });
}

export function useAdminNewsPost(id: number) {
    const { token } = useAuthenticatedUser();
    return useQuery({
        queryKey: ['news', 'admin', 'post', id],
        queryFn: () => fetchAdminNewsById(token, id),
        enabled: Number.isInteger(id) && id > 0,
    });
}

// Every news query key starts with 'news', so this refreshes public and admin views.
const invalidateNews = () =>
    queryClient.invalidateQueries({ queryKey: ['news'] });

export function useSaveNews(onSaved?: (post: NewsPost) => void) {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: ({ id, input }: { id?: number; input: NewsInput }) =>
            id ? updateNews(id, input, token) : createNews(input, token),
        onSuccess: (post) => {
            void invalidateNews();
            onSaved?.(post);
        },
        errorMessage: (e) => getErrorMessage(e, txt.admin.news.saveError),
        errorLogMessage: 'Save news error',
    });
}

export function useSetNewsStatus() {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: ({ id, status }: { id: number; status: NewsStatus }) =>
            setNewsStatus(id, status, token),
        onSuccess: invalidateNews,
        errorMessage: (e) => getErrorMessage(e, txt.admin.news.statusError),
        errorLogMessage: 'News status error',
    });
}

export function useDeleteNews() {
    const { token } = useAuthenticatedUser();
    return useMutationWithError({
        mutationFn: (id: number) => deleteNews(id, token),
        onSuccess: invalidateNews,
        errorMessage: (e) => getErrorMessage(e, txt.admin.news.deleteError),
        errorLogMessage: 'Delete news error',
    });
}
