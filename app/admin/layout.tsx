import type { Metadata } from 'next';
import { PrivateContent } from '@/components/auth/PrivateContent';
import { AdminOnly } from '@/components/auth/AdminOnly';
import AdminNav from '@/components/admin/AdminNav';
import { EmptyState } from '@/components/EmptyState';
import LazyErrorDialog from '@/components/error/LazyErrorDialog';
import Spinner from '@/components/Spinner';
import { Page } from '@/components/ui/Page';
import { pageTitle } from '@/lib/seo';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: pageTitle(txt.admin.title),
    robots: { index: false, follow: false },
};

export default function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <PrivateContent
            redirect
            fallback={
                <Page className='items-center'>
                    <Spinner />
                </Page>
            }
        >
            <Page className='gap-6'>
                <AdminOnly
                    fallback={<EmptyState message={txt.admin.noAccess} />}
                >
                    <AdminNav />
                    {children}
                </AdminOnly>
            </Page>
            <LazyErrorDialog />
        </PrivateContent>
    );
}
