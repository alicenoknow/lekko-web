'use client';

import Link from 'next/link';
import { useConfirmationDialog } from '@/hooks/useConfirmationDialog';
import { useDeleteDiscipline, useDisciplines } from '@/hooks/useDisciplines';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { ROW_ACTION_CLASS } from '@/components/admin/AdminSection';
import ConfirmationDialog from '@/components/forms/ConfirmationDialog';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { sortDisciplines } from '@/lib/disciplines';
import { txt } from '@/nls/texts';

const t = txt.admin.disciplines;

export default function AdminDisciplinesPage() {
    const { data, isLoading, isError, refetch } = useDisciplines();
    const deleteMutation = useDeleteDiscipline();
    const deleteConfirm = useConfirmationDialog<number>((id) =>
        deleteMutation.mutate(id)
    );
    const disciplines = sortDisciplines(data?.data ?? []);

    return (
        <>
            <AdminPageHeader
                title={t.title}
                addHref='/admin/disciplines/new'
                addLabel={t.add}
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError ? (
                <QueryErrorState
                    message={t.loadError}
                    onRetry={() => void refetch()}
                />
            ) : disciplines.length === 0 ? (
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
                                <th scope='col'>{t.colType}</th>
                                <th scope='col'>{txt.admin.actions}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {disciplines.map((discipline) => {
                                const isDeleting =
                                    deleteMutation.isPending &&
                                    deleteMutation.variables === discipline.id;
                                return (
                                    <tr key={discipline.id}>
                                        <th
                                            scope='row'
                                            className='!font-bold [overflow-wrap:anywhere]'
                                        >
                                            {discipline.name}
                                        </th>
                                        <td>{discipline.type}</td>
                                        <td>
                                            <div className='flex flex-wrap gap-x-3.5'>
                                                <Link
                                                    href={`/admin/disciplines/${discipline.id}`}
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
                                                            discipline.id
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
