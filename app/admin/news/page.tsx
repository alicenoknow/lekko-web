'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAdminNews, useDeleteNews, useSetNewsStatus } from '@/hooks/useNews';
import { useConfirmationDialog } from '@/hooks/useConfirmationDialog';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { ROW_ACTION_CLASS } from '@/components/admin/AdminSection';
import StatusBadge from '@/components/admin/StatusBadge';
import Pagination from '@/components/buttons/Pagination';
import ConfirmationDialog from '@/components/forms/ConfirmationDialog';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import NewsCategoryBadge from '@/components/news/NewsCategoryBadge';
import { formatDate } from '@/lib/dateUtils';
import { newsPostPath } from '@/lib/routes';
import { NewsStatus } from '@/types/news';
import { txt } from '@/nls/texts';

const t = txt.admin.news;

export default function AdminNewsPage() {
    const [page, setPage] = useState(1);
    const { data, isLoading, isError, isFetching, refetch } =
        useAdminNews(page);

    const deleteMutation = useDeleteNews();
    const statusMutation = useSetNewsStatus();

    const deleteConfirm = useConfirmationDialog<number>((id) =>
        deleteMutation.mutate(id)
    );
    const statusConfirm = useConfirmationDialog<{
        id: number;
        status: NewsStatus;
    }>((item) => statusMutation.mutate(item));
    const publishing = statusConfirm.item?.status === 'published';

    return (
        <>
            <AdminPageHeader
                title={t.title}
                addHref='/admin/news/new'
                addLabel={t.add}
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError || !data ? (
                <QueryErrorState
                    message={t.loadError}
                    onRetry={() => void refetch()}
                />
            ) : data.data.length === 0 ? (
                <EmptyState message={t.empty} />
            ) : (
                <div
                    className={`flex flex-col gap-4 ${isFetching ? 'opacity-60' : ''}`}
                >
                    <div className='table-scroll' tabIndex={0}>
                        <table className='data-table !min-w-[900px]'>
                            <caption className='sr-only'>
                                {t.listCaption}
                            </caption>
                            <thead>
                                <tr>
                                    <th scope='col' className='w-[32%]'>
                                        {t.colTitle}
                                    </th>
                                    <th scope='col'>{t.colCategory}</th>
                                    <th scope='col'>{t.colStatus}</th>
                                    <th scope='col'>{t.colPublished}</th>
                                    <th scope='col'>{txt.admin.actions}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.data.map((post) => {
                                    const busy =
                                        (deleteMutation.isPending &&
                                            deleteMutation.variables ===
                                                post.id) ||
                                        (statusMutation.isPending &&
                                            statusMutation.variables?.id ===
                                                post.id);
                                    return (
                                        <tr key={post.id}>
                                            <th
                                                scope='row'
                                                className='!font-bold [overflow-wrap:anywhere]'
                                            >
                                                {post.title}
                                            </th>
                                            <td>
                                                <NewsCategoryBadge
                                                    category={post.category}
                                                />
                                            </td>
                                            <td>
                                                <StatusBadge
                                                    status={post.status}
                                                />
                                            </td>
                                            <td className='whitespace-nowrap text-muted-2'>
                                                {post.published_at
                                                    ? formatDate(
                                                          post.published_at
                                                      )
                                                    : '–'}
                                            </td>
                                            <td>
                                                <div className='flex gap-x-3.5 whitespace-nowrap'>
                                                    <Link
                                                        href={`/admin/news/${post.id}`}
                                                        className={
                                                            ROW_ACTION_CLASS
                                                        }
                                                    >
                                                        {txt.admin.edit}
                                                    </Link>
                                                    {post.status ===
                                                        'published' && (
                                                        <Link
                                                            href={newsPostPath(
                                                                post.slug
                                                            )}
                                                            className={
                                                                ROW_ACTION_CLASS
                                                            }
                                                        >
                                                            {t.view}
                                                        </Link>
                                                    )}
                                                    <button
                                                        type='button'
                                                        disabled={busy}
                                                        className={
                                                            ROW_ACTION_CLASS
                                                        }
                                                        onClick={() =>
                                                            statusConfirm.openDialog(
                                                                {
                                                                    id: post.id,
                                                                    status:
                                                                        post.status ===
                                                                        'draft'
                                                                            ? 'published'
                                                                            : 'draft',
                                                                }
                                                            )
                                                        }
                                                    >
                                                        {post.status === 'draft'
                                                            ? t.publish
                                                            : t.unpublish}
                                                    </button>
                                                    <button
                                                        type='button'
                                                        disabled={busy}
                                                        className={`${ROW_ACTION_CLASS} !text-err-2`}
                                                        onClick={() =>
                                                            deleteConfirm.openDialog(
                                                                post.id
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
                    {data.pagination_info.total_pages > 1 && (
                        <Pagination
                            pagination={data.pagination_info}
                            changePage={setPage}
                        />
                    )}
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
            <ConfirmationDialog
                isOpen={statusConfirm.isOpen}
                title={publishing ? t.publish : t.unpublish}
                description={
                    publishing ? t.publishConfirm : t.unpublishConfirm
                }
                onConfirm={statusConfirm.handleConfirm}
                onCancel={statusConfirm.handleCancel}
                confirmLabel={txt.forms.confirm}
                cancelLabel={txt.forms.cancel}
            />
        </>
    );
}
