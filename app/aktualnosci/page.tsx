'use client';

import { Suspense, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useNews } from '@/hooks/useNews';
import NewsCard from '@/components/news/NewsCard';
import Pagination from '@/components/buttons/Pagination';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { newsListPath, ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';

function parsePage(value: string | null): number {
    const parsed = Number.parseInt(value ?? '', 10);
    return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
}

function NewsContent() {
    const router = useRouter();
    const page = parsePage(useSearchParams().get('page'));
    const { data, isLoading, isError, isFetching, refetch } = useNews(page);

    const changePage = useCallback(
        (newPage: number) =>
            router.push(newsListPath(newPage)),
        [router]
    );

    const outOfRange = !!data?.pagination_info.is_out_of_range_page && page > 1;
    useEffect(() => {
        if (outOfRange) router.replace(ROUTES.news);
    }, [outOfRange, router]);

    if (isLoading || outOfRange)
        return <LoadingState className='flex justify-center py-8' />;
    if (isError || !data)
        return (
            <QueryErrorState
                message={txt.news.error}
                onRetry={() => void refetch()}
            />
        );
    if (data.data.length === 0) return <EmptyState message={txt.news.empty} />;

    return (
        <div
            className={`flex flex-col gap-4 transition-opacity duration-200 ${isFetching ? 'pointer-events-none opacity-50' : ''}`}
        >
            {data.data.map((post) => (
                <NewsCard key={post.id} post={post} />
            ))}
            {data.pagination_info.total_pages > 1 && (
                <Pagination
                    pagination={data.pagination_info}
                    changePage={changePage}
                />
            )}
        </div>
    );
}

export default function NewsPage() {
    return (
        <>
            <h1 className='common-page-title text-left'>{txt.news.title}</h1>
            <Suspense
                fallback={<LoadingState className='flex justify-center py-8' />}
            >
                <NewsContent />
            </Suspense>
        </>
    );
}
