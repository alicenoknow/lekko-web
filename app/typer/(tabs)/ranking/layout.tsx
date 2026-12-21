import type { Metadata } from 'next';
import { pageTitle } from '@/lib/seo';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: pageTitle(txt.typerPage.titles.ranking),
};

export default function RankingLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
