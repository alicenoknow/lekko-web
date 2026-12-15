import type { Metadata } from 'next';
import { PrivateContent } from '@/components/auth/PrivateContent';
import Spinner from '@/components/Spinner';
import { Page } from '@/components/ui/Page';
import { pageTitle } from '@/lib/seo';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: pageTitle(txt.account.title),
    robots: { index: false, follow: false },
};

export default function AccountLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const loading = (
        <Page width='medium' className='items-center'>
            <Spinner />
        </Page>
    );
    return (
        <PrivateContent redirect fallback={loading}>
            {children}
        </PrivateContent>
    );
}
