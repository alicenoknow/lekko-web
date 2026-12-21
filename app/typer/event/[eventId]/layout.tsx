import type { Metadata } from 'next';
import { pageTitle } from '@/lib/seo';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: pageTitle(txt.typerPage.titles.event),
};

export default function EventLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
