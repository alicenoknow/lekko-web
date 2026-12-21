import type { Metadata } from 'next';
import { PrivateContent } from '@/components/auth/PrivateContent';
import LazyErrorDialog from '@/components/error/LazyErrorDialog';
import Spinner from '@/components/Spinner';
import { Page } from '@/components/ui/Page';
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
                {children}
            </Page>
            <LazyErrorDialog />
        </PrivateContent>
    );
}
