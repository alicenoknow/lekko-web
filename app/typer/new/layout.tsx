import type { Metadata } from 'next';
import { pageTitle } from '@/lib/seo';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: pageTitle(txt.typerPage.titles.new),
};

export default function CreateEventLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
