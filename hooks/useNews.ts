import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { fetchNews, fetchNewsBySlug, NewsNotFoundError } from '@/lib/api/news';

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
