'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    FaExternalLinkAlt,
    FaEye,
    FaEyeSlash,
    FaPen,
    FaTimesCircle,
} from 'react-icons/fa';
import { useAdminNews, useDeleteNews, useSetNewsStatus } from '@/hooks/useNews';
import { useConfirmationDialog } from '@/hooks/useConfirmationDialog';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import StatusBadge from '@/components/admin/StatusBadge';
import ActionIcon from '@/components/buttons/ActionIcon';
import Pagination from '@/components/buttons/Pagination';
import ConfirmationDialog from '@/components/forms/ConfirmationDialog';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/EmptyState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { formatDate } from '@/lib/dateUtils';
import { NewsListItem, NewsStatus } from '@/types/news';
import { newsPostPath } from '@/lib/routes';
import { txt } from '@/nls/texts';

const iconClass = 'text-primary-light';

export default function AdminNewsPage() {
    const router = useRouter();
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

    const renderRow = (post: NewsListItem) => {
        const isDeleting =
            deleteMutation.isPending && deleteMutation.variables === post.id;
        const isToggling =
            statusMutation.isPending &&
            statusMutation.variables?.id === post.id;
        return (
            <li
                key={post.id}
                className='flex flex-col gap-3 rounded-xl border border-light-gray bg-white p-4 text-left shadow-sm md:flex-row md:items-center md:justify-between'
            >
                <div className='flex flex-col gap-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                        <StatusBadge status={post.status} />
                        {post.published_at && (
                            <time
                                dateTime={post.published_at}
                                className='text-sm text-grey'
                            >
                                {formatDate(post.published_at)}
                            </time>
                        )}
                    </div>
                    <h2 className='text-lg font-bold'>{post.title}</h2>
                    <p className='text-sm text-grey'>{post.excerpt}</p>
                </div>
                <div className='flex shrink-0 gap-2'>
                    {post.status === 'published' && (
                        <ActionIcon
                            ariaLabel={txt.admin.news.view}
                            label={<FaExternalLinkAlt className={iconClass} />}
                            onClick={() => router.push(newsPostPath(post.slug))}
                        />
                    )}
                    <ActionIcon
                        ariaLabel={txt.admin.edit}
                        label={<FaPen className={iconClass} />}
                        onClick={() => router.push(`/admin/news/${post.id}`)}
                    />
                    <ActionIcon
                        ariaLabel={
                            post.status === 'draft'
                                ? txt.admin.news.publish
                                : txt.admin.news.unpublish
                        }
                        label={
                            post.status === 'draft' ? (
                                <FaEye className={iconClass} />
                            ) : (
                                <FaEyeSlash className={iconClass} />
                            )
                        }
                        onClick={() =>
                            statusConfirm.openDialog({
                                id: post.id,
                                status:
                                    post.status === 'draft'
                                        ? 'published'
                                        : 'draft',
                            })
                        }
                        loading={isToggling}
                        disabled={isToggling}
                    />
                    <ActionIcon
                        ariaLabel={txt.admin.delete}
                        label={<FaTimesCircle className='text-light-red' />}
                        onClick={() => deleteConfirm.openDialog(post.id)}
                        loading={isDeleting}
                        disabled={isDeleting}
                        variant='danger'
                    />
                </div>
            </li>
        );
    };

    const publishing = statusConfirm.item?.status === 'published';

    return (
        <>
            <AdminPageHeader
                title={txt.admin.news.title}
                addHref='/admin/news/new'
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError || !data ? (
                <QueryErrorState
                    message={txt.admin.news.loadError}
                    onRetry={() => void refetch()}
                />
            ) : data.data.length === 0 ? (
                <EmptyState message={txt.admin.news.empty} />
            ) : (
                <div
                    className={`flex flex-col gap-4 transition-opacity ${isFetching ? 'opacity-60' : ''}`}
                >
                    <ul className='flex flex-col gap-3'>
                        {data.data.map(renderRow)}
                    </ul>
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
                title={txt.admin.news.deleteTitle}
                description={txt.admin.news.deleteConfirm}
                onConfirm={deleteConfirm.handleConfirm}
                onCancel={deleteConfirm.handleCancel}
                confirmLabel={txt.forms.confirm}
                cancelLabel={txt.forms.cancel}
            />
            <ConfirmationDialog
                isOpen={statusConfirm.isOpen}
                title={
                    publishing
                        ? txt.admin.news.publish
                        : txt.admin.news.unpublish
                }
                description={
                    publishing
                        ? txt.admin.news.publishConfirm
                        : txt.admin.news.unpublishConfirm
                }
                onConfirm={statusConfirm.handleConfirm}
                onCancel={statusConfirm.handleCancel}
                confirmLabel={txt.forms.confirm}
                cancelLabel={txt.forms.cancel}
            />
        </>
    );
}
