'use client';

import { Suspense } from 'react';
import { useCallback, useMemo } from 'react';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import {
    keepPreviousData,
    useInfiniteQuery,
    useQuery,
} from '@tanstack/react-query';
import { useSearchParams, useRouter } from 'next/navigation';
import { fetchRanking } from '@/lib/api/ranking';
import { fetchCurrentUserRanking } from '@/lib/api/users';
import { fetchEvents } from '@/lib/api/events';
import { TyperEvent } from '@/types/events';
import Avatar from '@/components/ranking/Avatar';
import Badge from '@/components/ui/Badge';
import { EmptyState } from '@/components/EmptyState';
import { FIELD_LABEL_CLASS } from '@/components/forms/FormField';
import UserStats from '@/components/ranking/UserStats';
import Spinner from '@/components/Spinner';
import { txt } from '@/nls/texts';
import Pagination from '@/components/buttons/Pagination';
import DropdownField from '@/components/forms/DropdownField';
import { rankingPlaces } from '@/lib/ranking';

function parsePositiveInt(value: string | null): number | undefined {
    if (!value) return undefined;
    const parsed = Number.parseInt(value, 10);
    return Number.isNaN(parsed) || parsed <= 0 ? undefined : parsed;
}

function buildRankingUrl(params: {
    page?: number;
    eventId?: number | undefined;
}) {
    const p = new URLSearchParams();
    if (params.eventId !== undefined) p.set('eventId', String(params.eventId));
    if (params.page !== undefined && params.page > 1)
        p.set('page', String(params.page));
    const qs = p.toString();
    return qs ? `/typer/ranking?${qs}` : '/typer/ranking';
}

function RankingContent() {
    const { user, token } = useAuthenticatedUser();
    const searchParams = useSearchParams();
    const router = useRouter();

    const eventIdParam = searchParams.get('eventId');
    const pageParam = searchParams.get('page');

    const eventId = useMemo(
        () => parsePositiveInt(eventIdParam),
        [eventIdParam]
    );
    const page = useMemo(() => parsePositiveInt(pageParam) ?? 1, [pageParam]);

    const handleEventSelect = useCallback(
        (val: string | null) => {
            if (!val) {
                router.push(buildRankingUrl({ eventId: undefined }));
                return;
            }

            const parsedEventId = Number.parseInt(val, 10);
            if (!Number.isFinite(parsedEventId)) {
                router.push('/typer/ranking');
                return;
            }

            router.push(
                buildRankingUrl({
                    eventId: parsedEventId,
                })
            );
        },
        [router]
    );

    const handlePageChange = useCallback(
        (newPage: number) => {
            router.push(buildRankingUrl({ page: newPage, eventId }));
        },
        [router, eventId]
    );

    const {
        data: eventsData,
        isError: isEventsError,
        hasNextPage: hasNextEventsPage,
        isFetchingNextPage: isFetchingNextEventsPage,
        fetchNextPage: fetchNextEventsPage,
    } = useInfiniteQuery({
        queryKey: ['events', 'all'],
        queryFn: ({ pageParam }) => fetchEvents(token, pageParam),
        enabled: !!token,
        staleTime: 5 * 60 * 1000,
        initialPageParam: 1,
        getNextPageParam: (lastPage) =>
            lastPage.pagination_info.next_page ?? undefined,
    });

    const {
        data: ranking,
        isLoading,
        isFetching,
        isError,
    } = useQuery({
        queryKey: ['ranking', page, eventId],
        queryFn: () => fetchRanking(token, page, eventId),
        enabled: !!token,
        staleTime: 60 * 1000,
        placeholderData: keepPreviousData,
    });

    const { data: userRanking } = useQuery({
        queryKey: ['userRanking', 'me', eventId],
        queryFn: () => fetchCurrentUserRanking(token, eventId),
        enabled: !!token,
        staleTime: 60 * 1000,
    });

    const events = useMemo(
        () => eventsData?.pages.flatMap((eventsPage) => eventsPage.data) ?? [],
        [eventsData]
    );
    const selectedEvent = eventId
        ? events.find((e: TyperEvent) => e.id === eventId)
        : undefined;
    const normalizedCurrentUsername = user.username.trim().toLowerCase();
    const places = useMemo(
        () =>
            rankingPlaces(
                ranking?.data.map((r) => r.total_points) ?? [],
                ranking?.pagination_info.current_page ?? page
            ),
        [ranking, page]
    );

    const eventOptions = events.map((e: TyperEvent) => ({
        value: String(e.id),
        label: e.name,
    }));

    if (isLoading) {
        return (
            <div className='flex justify-center py-10'>
                <Spinner />
            </div>
        );
    }

    if (isError || !ranking?.data) {
        return <EmptyState message={txt.errors.rankingError} />;
    }

    return (
        <>
            <UserStats
                username={user.username}
                place={userRanking?.place}
                points={userRanking?.totalPoints}
            />
            <div className='flex flex-col gap-1.5 sm:max-w-[320px]'>
                <span className={FIELD_LABEL_CLASS}>{txt.ranking.scope}</span>
                <DropdownField
                    options={eventOptions}
                    selected={eventId ? String(eventId) : null}
                    onSelect={handleEventSelect}
                    placeholder={txt.ranking.all}
                    pagination={{
                        hasNextPage: !!hasNextEventsPage,
                        isFetchingNextPage: isFetchingNextEventsPage,
                        fetchNextPage: () => {
                            void fetchNextEventsPage();
                        },
                        autoFetchOnScrollEnd: true,
                        showLoadMoreAction: true,
                    }}
                />
                {isEventsError && (
                    <p role='alert' className='text-sm text-err-2'>
                        {txt.fetchErrorText}
                    </p>
                )}
            </div>

            {!isFetching && ranking.data.length === 0 ? (
                <EmptyState
                    message={
                        eventId ? txt.ranking.noRanking : txt.ranking.noRankingAll
                    }
                />
            ) : (
                <div
                    className={`flex flex-col gap-4 transition-opacity duration-200 ${isFetching ? 'pointer-events-none opacity-50' : ''}`}
                >
                    <div className='table-scroll' tabIndex={0}>
                        <table className='data-table !min-w-[340px]'>
                            <caption className='sr-only'>
                                {selectedEvent
                                    ? `${txt.ranking.caption}: ${selectedEvent.name}`
                                    : txt.ranking.caption}
                            </caption>
                            <thead>
                                <tr>
                                    <th scope='col' className='w-[18%]'>
                                        {txt.ranking.columns.place}
                                    </th>
                                    <th scope='col'>
                                        {txt.ranking.columns.player}
                                    </th>
                                    <th scope='col' className='w-[22%]'>
                                        {txt.ranking.columns.points}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {ranking.data.map((rank, i) => {
                                    const mine =
                                        rank.username.trim().toLowerCase() ===
                                        normalizedCurrentUsername;
                                    const cell = mine ? 'bg-tint font-bold' : '';
                                    return (
                                        <tr
                                            key={rank.username}
                                            aria-current={
                                                mine ? 'true' : undefined
                                            }
                                        >
                                            <td className={`font-bold ${cell}`}>
                                                {places[i] ?? i + 1}
                                            </td>
                                            <th
                                                scope='row'
                                                className={`!font-bold ${cell}`}
                                            >
                                                <span className='flex items-center gap-2.5'>
                                                    <Avatar
                                                        username={rank.username}
                                                        size={32}
                                                    />
                                                    <span className='[overflow-wrap:anywhere]'>
                                                        {rank.username}
                                                    </span>
                                                    {mine && (
                                                        <Badge tone='accent'>
                                                            {txt.ranking.you}
                                                        </Badge>
                                                    )}
                                                </span>
                                            </th>
                                            <td
                                                className={`tabular-nums ${cell}`}
                                            >
                                                {rank.total_points}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {ranking.pagination_info.total_pages > 1 && (
                        <Pagination
                            pagination={ranking.pagination_info}
                            changePage={handlePageChange}
                        />
                    )}
                </div>
            )}
        </>
    );
}

export default function RankingPage() {
    return (
        <Suspense
            fallback={
                <div className='flex justify-center py-10'>
                    <Spinner />
                </div>
            }
        >
            <RankingContent />
        </Suspense>
    );
}
