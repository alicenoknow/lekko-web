'use client';

import { useRouter } from 'next/navigation';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import NewsForm from '@/components/admin/NewsForm';
import { useSaveNews } from '@/hooks/useNews';
import { txt } from '@/nls/texts';

export default function AdminNewNewsPage() {
    const router = useRouter();
    const save = useSaveNews(() => router.push('/admin/news'));

    return (
        <>
            <AdminPageHeader
                title={txt.admin.news.create}
                backHref='/admin/news'
            />
            <NewsForm
                isSaving={save.isPending}
                onSubmit={(input) => save.mutate({ input })}
            />
        </>
    );
}
