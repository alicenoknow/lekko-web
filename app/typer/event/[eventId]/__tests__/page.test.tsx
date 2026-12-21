import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EventDetailPage from '../page';
import { ApiRequestError } from '@/lib/api/common';
import { txt } from '@/nls/texts';

const details = vi.hoisted(() => ({ error: null as unknown }));

vi.mock('next/navigation', () => ({
    useParams: () => ({ eventId: '1' }),
}));

vi.mock('@/hooks/useAuthenticatedUser', () => ({
    useAuthenticatedUser: () => ({ token: 'token' }),
}));

vi.mock('@/hooks/useEventDetails', () => ({
    useEventDetails: () => {
        const failed = {
            isLoading: false,
            error: details.error,
            data: undefined,
        };
        const idle = { isLoading: false, error: null, data: undefined };
        return {
            eventQuery: failed,
            questionsQuery: idle,
            answersQuery: idle,
            userRankingQuery: idle,
            isPastDeadline: false,
        };
    },
}));

describe('EventDetailPage load errors', () => {
    it('says the event was not found for a 404', () => {
        details.error = new ApiRequestError(txt.errors.notFound, 404);
        render(<EventDetailPage />);
        expect(screen.getByRole('alert').textContent).toBe(txt.events.notFound);
    });

    it('shows the connection error instead of not found when offline', () => {
        details.error = new ApiRequestError(txt.errors.network);
        render(<EventDetailPage />);
        expect(screen.getByRole('alert').textContent).toBe(txt.errors.network);
    });
});
