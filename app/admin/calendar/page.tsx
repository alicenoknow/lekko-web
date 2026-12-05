'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { FaPen, FaTimesCircle } from 'react-icons/fa';
import {
    useCalendarEvents,
    useDeleteCalendarEvent,
} from '@/hooks/useCalendar';
import { useConfirmationDialog } from '@/hooks/useConfirmationDialog';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import CategoryBadge from '@/components/calendar/CategoryBadge';
import ActionIcon from '@/components/buttons/ActionIcon';
import ConfirmationDialog from '@/components/forms/ConfirmationDialog';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { groupEventsByMonth } from '@/lib/calendar';
import { formatDateRange } from '@/lib/dateUtils';
import { txt } from '@/nls/texts';

export default function AdminCalendarPage() {
    const router = useRouter();
    const { data, isLoading, isError, refetch } = useCalendarEvents();
    const deleteMutation = useDeleteCalendarEvent();
    const deleteConfirm = useConfirmationDialog<number>((id) =>
        deleteMutation.mutate(id)
    );

    const groups = useMemo(
        () => groupEventsByMonth(data?.data ?? [], 'desc'),
        [data]
    );

    return (
        <>
            <AdminPageHeader
                title={txt.admin.calendar.title}
                addHref='/admin/calendar/new'
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError ? (
                <QueryErrorState
                    message={txt.admin.calendar.loadError}
                    onRetry={() => void refetch()}
                />
            ) : groups.length === 0 ? (
                <EmptyState message={txt.admin.calendar.empty} />
            ) : (
                groups.map((group) => (
                    <section key={group.key} className='flex flex-col gap-3'>
                        <h2 className='text-left text-xl font-bold'>
                            {group.label}
                        </h2>
                        <ul className='flex flex-col gap-3'>
                            {group.events.map((event) => {
                                const isDeleting =
                                    deleteMutation.isPending &&
                                    deleteMutation.variables === event.id;
                                return (
                                    <li
                                        key={event.id}
                                        className='flex flex-col gap-3 rounded-xl border border-light-gray bg-white p-4 text-left shadow-sm md:flex-row md:items-center md:justify-between'
                                    >
                                        <div className='flex flex-col gap-1'>
                                            <div className='flex flex-wrap items-center gap-2'>
                                                <time
                                                    dateTime={event.start_date}
                                                    className='text-sm text-grey'
                                                >
                                                    {formatDateRange(
                                                        event.start_date,
                                                        event.end_date
                                                    )}
                                                </time>
                                                <CategoryBadge
                                                    category={event.category}
                                                />
                                            </div>
                                            <h3 className='text-lg font-bold'>
                                                {event.name}
                                            </h3>
                                            <p className='text-sm text-grey'>
                                                {event.location}
                                            </p>
                                        </div>
                                        <div className='flex shrink-0 gap-2'>
                                            <ActionIcon
                                                ariaLabel={txt.admin.edit}
                                                label={
                                                    <FaPen className='text-primary-light' />
                                                }
                                                onClick={() =>
                                                    router.push(
                                                        `/admin/calendar/${event.id}`
                                                    )
                                                }
                                            />
                                            <ActionIcon
                                                ariaLabel={txt.admin.delete}
                                                label={
                                                    <FaTimesCircle className='text-light-red' />
                                                }
                                                onClick={() =>
                                                    deleteConfirm.openDialog(
                                                        event.id
                                                    )
                                                }
                                                loading={isDeleting}
                                                disabled={isDeleting}
                                                variant='danger'
                                            />
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                ))
            )}
            <ConfirmationDialog
                isOpen={deleteConfirm.isOpen}
                title={txt.admin.calendar.deleteTitle}
                description={txt.admin.calendar.deleteConfirm}
                onConfirm={deleteConfirm.handleConfirm}
                onCancel={deleteConfirm.handleCancel}
                confirmLabel={txt.forms.confirm}
                cancelLabel={txt.forms.cancel}
            />
        </>
    );
}
