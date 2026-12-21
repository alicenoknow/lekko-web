import type { Metadata } from 'next';
import { PrivateContent } from '@/components/auth/PrivateContent';
import { RoleOnly } from '@/components/auth/RoleOnly';
import { CONTENT_ROLES } from '@/lib/admin';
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
                <RoleOnly
                    roles={CONTENT_ROLES}
                    fallback={<EmptyState message={txt.errors.noAccess} />}
                >
                    <AdminNav />
                    {children}
                </RoleOnly>
            </Page>
            <LazyErrorDialog />
        </PrivateContent>
    );
}
