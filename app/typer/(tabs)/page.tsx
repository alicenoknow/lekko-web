'use client';

import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { deleteEvent, fetchEvents, setEventStatus } from '@/lib/api/events';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import Spinner from '@/components/Spinner';
import { txt } from '@/nls/texts';
import Pagination from '@/components/buttons/Pagination';
import { EmptyState } from '@/components/EmptyState';
import UserStats from '@/components/ranking/UserStats';
import { fetchCurrentUserRanking } from '@/lib/api/users';
import { RoleOnly } from '@/components/auth/RoleOnly';
import { TYPER_ROLES } from '@/lib/admin';
import { useRouter } from 'next/navigation';
import { queryClient } from '@/context/QueryProvider';
import EventCard from '@/components/event/EventCard';
import LazyAddEvent from '@/components/event/LazyAddEvent';
import ConfirmationDialog from '@/components/forms/ConfirmationDialog';
import { useMutationWithError } from '@/hooks/useMutationWithError';
import { useConfirmationDialog } from '@/hooks/useConfirmationDialog';
import { getErrorMessage } from '@/lib/api/common';

const t = txt.typerPage;

export default function EventsPage() {
    const router = useRouter();
    const [page, setPage] = useState(1);
    const { user, token } = useAuthenticatedUser();
    const { data: userRanking } = useQuery({
        queryKey: ['userRanking', 'me', undefined],
        queryFn: () => fetchCurrentUserRanking(token),
        enabled: !!token,
        staleTime: 60 * 1000,
    });

    const {
        data: events,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ['events', page],
        queryFn: () => fetchEvents(token, page),
        enabled: !!token,
        placeholderData: keepPreviousData,
        staleTime: 10 * 60 * 1000,
    });

    const {
        mutate: deleteEventMutation,
        isPending: isDeleting,
        variables: deletingEventId,
    } = useMutationWithError({
        mutationFn: (id: number) => deleteEvent(id, token),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['events'] });
        },
        errorMessage: txt.events.removeError,
    });

    const {
        mutate: toggleStatusMutation,
        isPending: isTogglingStatus,
        variables: togglingStatusId,
    } = useMutationWithError({
        mutationFn: ({
            id,
            status,
        }: {
            id: number;
            status: 'draft' | 'published';
        }) => setEventStatus(id, status, token),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['events'] });
        },
        errorMessage: txt.errors.eventStatusUpdate,
    });

    const deleteConfirm = useConfirmationDialog<number>((id) =>
        deleteEventMutation(id)
    );

    const toggleConfirm = useConfirmationDialog<{
        id: number;
        status: 'draft' | 'published';
    }>((item) => toggleStatusMutation(item));

    const handleToggleStatusRequest = (
        id: number,
        currentStatus: 'draft' | 'published'
    ) => {
        toggleConfirm.openDialog({
            id,
            status: currentStatus === 'draft' ? 'published' : 'draft',
        });
    };

    if (isLoading)
        return (
            <div className='flex justify-center py-10'>
                <Spinner />
            </div>
        );

    if (isError)
        return <EmptyState message={getErrorMessage(error, t.error)} />;

    const now = Date.now();
    const list = events?.data ?? [];
    const groups = [
        {
            title: t.open,
            items: list.filter((event) => Date.parse(event.deadline) > now),
        },
        {
            title: t.closed,
            items: list.filter((event) => !(Date.parse(event.deadline) > now)),
        },
    ].filter((group) => group.items.length > 0);

    return (
        <>
            <UserStats
                username={user.username}
                place={userRanking?.place}
                points={userRanking?.totalPoints}
            />
            <RoleOnly roles={TYPER_ROLES}>
                <div className='flex justify-end'>
                    <LazyAddEvent
                        onEventAdd={() => router.push('/typer/new')}
                    />
                </div>
            </RoleOnly>
            {groups.length === 0 ? (
                <EmptyState message={t.empty} />
            ) : (
                groups.map((group) => (
                    <section key={group.title} className='flex flex-col gap-3'>
                        <h2 className='text-xl uppercase'>{group.title}</h2>
                        <ul className='flex flex-col gap-3'>
                            {group.items.map((event) => (
                                <EventCard
                                    key={event.id}
                                    event={event}
                                    onEdit={() =>
                                        router.push(`/typer/event/${event.id}`)
                                    }
                                    onAdminEdit={() =>
                                        router.push(
                                            `/typer/event/${event.id}/admin`
                                        )
                                    }
                                    onDelete={() =>
                                        deleteConfirm.openDialog(event.id)
                                    }
                                    onToggleStatus={() =>
                                        handleToggleStatusRequest(
                                            event.id,
                                            event.status
                                        )
                                    }
                                    onGoToRanking={() =>
                                        router.push(
                                            `/typer/ranking?eventId=${event.id}`
                                        )
                                    }
                                    isDeleting={
                                        isDeleting &&
                                        deletingEventId === event.id
                                    }
                                    isTogglingStatus={
                                        isTogglingStatus &&
                                        togglingStatusId?.id === event.id
                                    }
                                />
                            ))}
                        </ul>
                    </section>
                ))
            )}
            {events && events.pagination_info.total_pages > 1 && (
                <Pagination
                    pagination={events.pagination_info}
                    changePage={setPage}
                />
            )}
            <ConfirmationDialog
                isOpen={deleteConfirm.isOpen}
                title={txt.events.delete}
                description={txt.events.deleteConfirm}
                onConfirm={deleteConfirm.handleConfirm}
                onCancel={deleteConfirm.handleCancel}
                confirmLabel={txt.forms.confirm}
                cancelLabel={txt.forms.cancel}
            />
            <ConfirmationDialog
                isOpen={toggleConfirm.isOpen}
                title={
                    toggleConfirm.item?.status === 'published'
                        ? txt.events.publish
                        : txt.events.unpublish
                }
                description={
                    toggleConfirm.item?.status === 'published'
                        ? txt.events.publishConfirm
                        : txt.events.unpublishConfirm
                }
                onConfirm={toggleConfirm.handleConfirm}
                onCancel={toggleConfirm.handleCancel}
                confirmLabel={txt.forms.confirm}
                cancelLabel={txt.forms.cancel}
            />
        </>
    );
}
