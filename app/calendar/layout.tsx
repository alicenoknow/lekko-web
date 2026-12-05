import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Kalendarz | Lekkoatletawka',
};

export default function CalendarLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className='flex flex-1 flex-col bg-primary-light'>
            <div className='flex flex-1 justify-center px-4 py-8 md:px-6 md:py-12'>
                <div className='flex w-full max-w-4xl flex-col space-y-6'>
                    {children}
                </div>
            </div>
        </div>
    );
}
