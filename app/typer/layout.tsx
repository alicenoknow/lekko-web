import type { Metadata } from 'next';
import { PrivateContent } from '@/components/auth/PrivateContent';
import { RoleOnly } from '@/components/auth/RoleOnly';
import { EmptyState } from '@/components/EmptyState';
import LazyErrorDialog from '@/components/error/LazyErrorDialog';
import Spinner from '@/components/Spinner';
import { Page } from '@/components/ui/Page';
import { PLAYER_ROLES } from '@/lib/admin';
import { pageTitle } from '@/lib/seo';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: pageTitle(txt.typerPage.heading),
};

export default function TyperLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <PrivateContent
            redirect
            fallback={
                <Page width='medium' className='items-center'>
                    <Spinner />
                </Page>
            }
        >
            <Page width='medium' className='gap-6'>
                <RoleOnly
                    roles={PLAYER_ROLES}
                    fallback={<EmptyState message={txt.typerPage.noAccess} />}
                >
                    {children}
                </RoleOnly>
            </Page>
            <LazyErrorDialog />
        </PrivateContent>
    );
}
