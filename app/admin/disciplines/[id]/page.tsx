'use client';

import { useParams, useRouter } from 'next/navigation';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import DisciplineForm from '@/components/admin/DisciplineForm';
import { LoadingState } from '@/components/LoadingState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { useDiscipline, useSaveDiscipline } from '@/hooks/useDisciplines';
import { txt } from '@/nls/texts';

export default function AdminEditDisciplinePage() {
    const router = useRouter();
    const id = Number(useParams<{ id: string }>().id);
    const { data: discipline, isLoading, isError, refetch } = useDiscipline(id);
    const save = useSaveDiscipline(() => router.push('/admin/disciplines'));

    return (
        <>
            <AdminPageHeader
                title={txt.admin.disciplines.edit}
                backHref='/admin/disciplines'
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError || !discipline ? (
                <QueryErrorState
                    message={txt.admin.disciplines.notFound}
                    onRetry={() => void refetch()}
                />
            ) : (
                <DisciplineForm
                    key={discipline.id}
                    initial={discipline}
                    isSaving={save.isPending}
                    onSubmit={(input) => save.mutate({ id, input })}
                />
            )}
        </>
    );
}
