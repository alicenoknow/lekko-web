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
            <div className='flex flex-col gap-2.5'>
                <h1 className='text-[32px] leading-tight uppercase sm:text-[40px]'>
                    {txt.typerPage.heading}
                </h1>
                <SectionTabs
                    label={txt.typerPage.tabsLabel}
                    links={LINKS}
                    exact={['/typer']}
                />
            </div>
            {children}
        </>
    );
}
