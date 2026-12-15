'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import {
    useCalendarEvents,
    useDeleteCalendarEvent,
} from '@/hooks/useCalendar';
import { useBroadcasts } from '@/hooks/useBroadcasts';
import { useConfirmationDialog } from '@/hooks/useConfirmationDialog';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { ROW_ACTION_CLASS } from '@/components/admin/AdminSection';
import {
    eventClassLabel,
    eventTone,
} from '@/components/calendar/tierStyles';
import ConfirmationDialog from '@/components/forms/ConfirmationDialog';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import Badge from '@/components/ui/Badge';
import { formatDateRange } from '@/lib/dateUtils';
import { txt } from '@/nls/texts';

const t = txt.admin.calendar;

export default function AdminCalendarPage() {
    const { data, isLoading, isError, refetch } = useCalendarEvents();
    const { data: broadcasts } = useBroadcasts();
    const deleteMutation = useDeleteCalendarEvent();
    const deleteConfirm = useConfirmationDialog<number>((id) =>
        deleteMutation.mutate(id)
    );

    const events = useMemo(
        () =>
            [...(data?.data ?? [])].sort((a, b) =>
                b.start_date.localeCompare(a.start_date)
            ),
        [data]
    );
    const broadcastCount = useMemo(() => {
        const counts = new Map<number, number>();
        for (const item of broadcasts?.data ?? [])
            counts.set(
                item.calendar_event_id,
                (counts.get(item.calendar_event_id) ?? 0) + 1
            );
        return counts;
    }, [broadcasts]);

    return (
        <>
            <AdminPageHeader
                title={t.title}
                addHref='/admin/calendar/new'
                addLabel={t.add}
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError ? (
                <QueryErrorState
                    message={t.loadError}
                    onRetry={() => void refetch()}
                />
            ) : events.length === 0 ? (
                <EmptyState message={t.empty} />
            ) : (
                <div className='table-scroll' tabIndex={0}>
                    <table className='data-table !min-w-[760px]'>
                        <caption className='sr-only'>{t.listCaption}</caption>
                        <thead>
                            <tr>
                                <th scope='col'>{t.colDate}</th>
                                <th scope='col' className='w-[32%]'>
                                    {t.colName}
                                </th>
                                <th scope='col'>{t.colPlace}</th>
                                <th scope='col'>{t.colClass}</th>
                                <th scope='col'>{t.colBroadcasts}</th>
                                <th scope='col'>{txt.admin.actions}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {events.map((event) => {
                                const tone = eventTone(event);
                                const isDeleting =
                                    deleteMutation.isPending &&
                                    deleteMutation.variables === event.id;
                                return (
                                    <tr key={event.id}>
                                        <td className='text-muted-2'>
                                            <time dateTime={event.start_date}>
                                                {formatDateRange(
                                                    event.start_date,
                                                    event.end_date
                                                )}
                                            </time>
                                        </td>
                                        <th
                                            scope='row'
                                            className='!font-bold [overflow-wrap:anywhere]'
                                        >
                                            {event.name}
                                        </th>
                                        <td>
                                            {[event.location, event.country]
                                                .filter(Boolean)
                                                .join(' · ')}
                                        </td>
                                        <td>
                                            <Badge
                                                tone={
                                                    tone === 'plain'
                                                        ? 'chip'
                                                        : tone
                                                }
                                            >
                                                {eventClassLabel(event)}
                                            </Badge>
                                        </td>
                                        <td className='tabular-nums'>
                                            {broadcastCount.get(event.id) ?? 0}
                                        </td>
                                        <td>
                                            <div className='flex flex-wrap gap-x-3.5'>
                                                <Link
                                                    href={`/admin/calendar/${event.id}`}
                                                    className={ROW_ACTION_CLASS}
                                                >
                                                    {txt.admin.edit}
                                                </Link>
                                                <button
                                                    type='button'
                                                    disabled={isDeleting}
                                                    className={`${ROW_ACTION_CLASS} !text-err-2`}
                                                    onClick={() =>
                                                        deleteConfirm.openDialog(
                                                            event.id
                                                        )
                                                    }
                                                >
                                                    {txt.admin.delete}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
            <ConfirmationDialog
                isOpen={deleteConfirm.isOpen}
                title={t.deleteTitle}
                description={t.deleteConfirm}
                onConfirm={deleteConfirm.handleConfirm}
                onCancel={deleteConfirm.handleCancel}
                confirmLabel={txt.forms.confirm}
                cancelLabel={txt.forms.cancel}
            />
        </>
    );
}
