import type { Metadata } from 'next';
import { PrivateContent } from '@/components/auth/PrivateContent';
import { AdminOnly } from '@/components/auth/AdminOnly';
import AdminNav from '@/components/admin/AdminNav';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import LazyErrorDialog from '@/components/error/LazyErrorDialog';
import Spinner from '@/components/Spinner';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: 'Panel administratora | Lekkoatletawka',
    robots: { index: false, follow: false },
};

export default function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <PrivateContent redirect fallback={<Spinner />}>
            <div className='bg-primary-light flex flex-1 flex-col'>
                <div className='flex flex-1 justify-center px-4 py-8 md:px-6 md:py-12'>
                    <div className='flex w-full max-w-4xl flex-col space-y-6'>
                        <AdminOnly
                            fallback={
                                <ErrorMessage
                                    errorMessage={txt.admin.noAccess}
                                />
                            }
                        >
                            <AdminNav />
                            {children}
                        </AdminOnly>
                    </div>
                </div>
            </div>
            <LazyErrorDialog />
        </PrivateContent>
    );
}
