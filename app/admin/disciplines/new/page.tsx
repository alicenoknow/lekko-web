'use client';

import { useRouter } from 'next/navigation';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import DisciplineForm from '@/components/admin/DisciplineForm';
import { useSaveDiscipline } from '@/hooks/useDisciplines';
import { txt } from '@/nls/texts';

export default function AdminNewDisciplinePage() {
    const router = useRouter();
    const save = useSaveDiscipline(() => router.push('/admin/disciplines'));

    return (
        <>
            <AdminPageHeader
                title={txt.admin.disciplines.create}
                backHref='/admin/disciplines'
            />
            <DisciplineForm
                isSaving={save.isPending}
                onSubmit={(input) => save.mutate({ input })}
            />
        </>
    );
}
