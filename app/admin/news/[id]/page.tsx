'use client';

import { useParams, useRouter } from 'next/navigation';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import NewsForm from '@/components/admin/NewsForm';
import StatusBadge from '@/components/admin/StatusBadge';
import { LoadingState } from '@/components/LoadingState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { useAdminNewsPost, useSaveNews } from '@/hooks/useNews';
import { txt } from '@/nls/texts';

export default function AdminEditNewsPage() {
    const router = useRouter();
    const id = Number(useParams<{ id: string }>().id);
    const { data: post, isLoading, isError, refetch } = useAdminNewsPost(id);
    const save = useSaveNews(() => router.push('/admin/news'));

    return (
        <>
            <AdminPageHeader
                title={txt.admin.news.edit}
                backHref='/admin/news'
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError || !post ? (
                <QueryErrorState
                    message={txt.admin.news.notFound}
                    onRetry={() => void refetch()}
                />
            ) : (
                <>
                    <div className='self-start'>
                        <StatusBadge status={post.status} />
                    </div>
                    <NewsForm
                        key={post.id}
                        initial={post}
                        isSaving={save.isPending}
                        onSubmit={(input) => save.mutate({ id, input })}
                    />
                </>
            )}
        </>
    );
}
