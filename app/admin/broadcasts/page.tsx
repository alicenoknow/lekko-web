'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useBroadcasts } from '@/hooks/useBroadcasts';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { ROW_ACTION_CLASS } from '@/components/admin/AdminSection';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { ButtonLink } from '@/components/ui/Button';
import { formatDayHeading, formatTime, warsawDate } from '@/lib/broadcasts';
import { txt } from '@/nls/texts';

const t = txt.admin.broadcasts;

/** Read-only overview; broadcasts are edited inside their calendar event. */
export default function AdminBroadcastsPage() {
    const { data, isLoading, isError, refetch } = useBroadcasts();
    const broadcasts = useMemo(
        () =>
            [...(data?.data ?? [])].sort(
                (a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at)
            ),
        [data]
    );

    return (
        <>
            <AdminPageHeader title={t.title}>
                <ButtonLink href='/admin/calendar' variant='outline'>
                    {txt.admin.calendar.title}
                </ButtonLink>
            </AdminPageHeader>
            <p className='text-muted'>{t.lead}</p>
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError ? (
                <QueryErrorState
                    message={t.loadError}
                    onRetry={() => void refetch()}
                />
            ) : broadcasts.length === 0 ? (
                <EmptyState message={t.empty} />
            ) : (
                <div className='table-scroll' tabIndex={0}>
                    <table className='data-table !min-w-[720px]'>
                        <caption className='sr-only'>{t.listCaption}</caption>
                        <thead>
                            <tr>
                                <th scope='col'>{t.colWhen}</th>
                                <th scope='col' className='w-[30%]'>
                                    {t.colEvent}
                                </th>
                                <th scope='col'>{t.colChannel}</th>
                                <th scope='col'>{t.colNote}</th>
                                <th scope='col'>{txt.admin.actions}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {broadcasts.map((broadcast) => (
                                <tr key={broadcast.id}>
                                    <td>
                                        <time dateTime={broadcast.starts_at}>
                                            <span className='block first-letter:uppercase'>
                                                {formatDayHeading(
                                                    warsawDate(
                                                        broadcast.starts_at
                                                    )
                                                )}
                                            </span>
                                            <span className='font-bold tabular-nums'>
                                                {formatTime(broadcast.starts_at)}
                                                {broadcast.ends_at &&
                                                    `–${formatTime(broadcast.ends_at)}`}
                                            </span>
                                        </time>
                                    </td>
                                    <th
                                        scope='row'
                                        className='!font-bold [overflow-wrap:anywhere]'
                                    >
                                        {broadcast.event.name}
                                    </th>
                                    <td>{broadcast.channel}</td>
                                    <td className='text-muted-2'>
                                        {broadcast.note ?? '–'}
                                    </td>
                                    <td>
                                        <Link
                                            href={`/admin/calendar/${broadcast.calendar_event_id}#transmisje`}
                                            className={ROW_ACTION_CLASS}
                                        >
                                            {t.editEvent}
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
