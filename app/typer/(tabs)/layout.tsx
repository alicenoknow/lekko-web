import SectionTabs from '@/components/navbar/SectionTabs';
import { txt } from '@/nls/texts';

const LINKS = [
    { href: '/typer', label: txt.events.title },
    { href: '/typer/ranking', label: txt.ranking.title },
];

export default function TyperTabsLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <>
            <SectionTabs links={LINKS} exact={['/typer']} />
            {children}
        </>
    );
}
