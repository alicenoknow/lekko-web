import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchEventById } from '@/lib/api/events';
import { fetchQuestionsFromEvent } from '@/lib/api/questions';
import { fetchAnswers } from '@/lib/api/answers';
import { fetchCurrentUserRanking } from '@/lib/api/users';
import { useIsPast } from '@/hooks/useIsPast';

// Questions (correct answers), answers (points) and rankings change when an
// admin enters results, so don't keep them for long.
const RESULTS_STALE_MS = 60 * 1000;

export function useEventDetails(token: string, eventId: number) {
    const eventQuery = useQuery({
        queryKey: ['event', eventId],
        queryFn: () => fetchEventById(token, eventId),
        enabled: !!token && !!eventId,
        staleTime: 5 * 60 * 1000,
    });

    const questionsQuery = useQuery({
        queryKey: ['questions', eventId],
        queryFn: () => fetchQuestionsFromEvent(token, eventId),
        enabled: !!token && !!eventId,
        staleTime: RESULTS_STALE_MS,
    });

    const questionIds = useMemo(
        () => questionsQuery.data?.data?.map((q) => q.id) || [],
        [questionsQuery.data?.data]
    );

    const answersQuery = useQuery({
        queryKey: ['answers', questionIds],
        queryFn: () => fetchAnswers(token, questionIds),
        enabled: !!token && questionIds.length > 0,
        staleTime: RESULTS_STALE_MS,
    });

    const isPastDeadline = useIsPast(eventQuery.data?.deadline);

    const userRankingQuery = useQuery({
        queryKey: ['userRanking', eventId],
        queryFn: () => fetchCurrentUserRanking(token, eventId),
        enabled: !!token && !!eventId && isPastDeadline,
        staleTime: RESULTS_STALE_MS,
    });

    return {
        eventQuery,
        questionsQuery,
        answersQuery,
        questionIds,
        isPastDeadline,
        userRankingQuery,
    };
}
