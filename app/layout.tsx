import type { Metadata } from 'next';
import { Inter, Metrophobic } from 'next/font/google';
import './globals.css';
import Footer from '@/components/Footer';
import NavBar from '@/components/navbar/NavBar';
import { HydrateUser } from '@/components/auth/HydrateUser';
import QueryProvider from '@/context/QueryProvider';
import { ErrorBoundary } from '@/components/error/ErrorBoundary';
import { THEME_INIT_SCRIPT } from '@/components/theme/theme';
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from '@/lib/seo';

const inter = Inter({
    subsets: ['latin', 'latin-ext'],
    variable: '--font-inter',
    display: 'swap',
});

const metrophobic = Metrophobic({
    subsets: ['latin', 'latin-ext'],
    weight: '400',
    variable: '--font-metrophobic',
    display: 'swap',
});

export const metadata: Metadata = {
    metadataBase: new URL(siteUrl()),
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    openGraph: {
        type: 'website',
        siteName: SITE_NAME,
        locale: 'pl_PL',
        title: SITE_NAME,
        description: SITE_DESCRIPTION,
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        // The theme script sets data-theme before React hydrates.
        <html
            lang='pl'
            data-scroll-behavior='smooth'
            className={`${inter.variable} ${metrophobic.variable}`}
            suppressHydrationWarning
        >
            <head>
                <script
                    dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
                />
            </head>
            <body>
                <ErrorBoundary>
                    <QueryProvider>
                        <div className='flex min-h-screen flex-col'>
                            <HydrateUser />
                            <NavBar />
                            <main id='tresc' className='flex flex-1 flex-col'>
                                {children}
                            </main>
                            <Footer />
                        </div>
                    </QueryProvider>
                </ErrorBoundary>
            </body>
        </html>
    );
}
