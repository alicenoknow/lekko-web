import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Ranking | Lekkoatletawka',
};

export default function RankingLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return children;
}
