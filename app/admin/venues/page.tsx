'use client';

import Link from 'next/link';
import { useConfirmationDialog } from '@/hooks/useConfirmationDialog';
import { useDeleteVenue, useVenues } from '@/hooks/useVenues';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { ROW_ACTION_CLASS } from '@/components/admin/AdminSection';
import ConfirmationDialog from '@/components/forms/ConfirmationDialog';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { venuePath } from '@/lib/routes';
import { txt } from '@/nls/texts';

const t = txt.admin.venues;

export default function AdminVenuesPage() {
    const { data, isLoading, isError, refetch } = useVenues();
    const deleteMutation = useDeleteVenue();
    const deleteConfirm = useConfirmationDialog<number>((id) =>
        deleteMutation.mutate(id)
    );
    const venues = data?.data ?? [];

    return (
        <>
            <AdminPageHeader
                title={t.title}
                addHref='/admin/venues/new'
                addLabel={t.add}
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError ? (
                <QueryErrorState
                    message={t.loadError}
                    onRetry={() => void refetch()}
                />
            ) : venues.length === 0 ? (
                <EmptyState message={t.empty} />
            ) : (
                <div className='table-scroll' tabIndex={0}>
                    <table className='data-table'>
                        <caption className='sr-only'>{t.listCaption}</caption>
                        <thead>
                            <tr>
                                <th scope='col' className='w-[40%]'>
                                    {t.colName}
                                </th>
                                <th scope='col'>{t.colCity}</th>
                                <th scope='col'>{t.colStats}</th>
                                <th scope='col'>{txt.admin.actions}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {venues.map((venue) => {
                                const isDeleting =
                                    deleteMutation.isPending &&
                                    deleteMutation.variables === venue.id;
                                return (
                                    <tr key={venue.id}>
                                        <th
                                            scope='row'
                                            className='!font-bold [overflow-wrap:anywhere]'
                                        >
                                            {venue.name}
                                        </th>
                                        <td>{venue.city}</td>
                                        <td className='text-muted-2'>
                                            {venue.lekko_city
                                                ? `${t.statsOn}: ${venue.lekko_city}`
                                                : t.statsOff}
                                        </td>
                                        <td>
                                            <div className='flex flex-wrap gap-x-3.5'>
                                                <Link
                                                    href={`/admin/venues/${encodeURIComponent(venue.slug)}`}
                                                    className={ROW_ACTION_CLASS}
                                                >
                                                    {txt.admin.edit}
                                                </Link>
                                                <Link
                                                    href={venuePath(venue.slug)}
                                                    className={ROW_ACTION_CLASS}
                                                >
                                                    {t.view}
                                                </Link>
                                                <button
                                                    type='button'
                                                    disabled={isDeleting}
                                                    className={`${ROW_ACTION_CLASS} !text-err-2`}
                                                    onClick={() =>
                                                        deleteConfirm.openDialog(
                                                            venue.id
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
