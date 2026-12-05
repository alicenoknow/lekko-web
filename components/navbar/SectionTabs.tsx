'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isActivePath } from './NavButton';

interface Props {
    links: readonly { href: string; label: string }[];
    /** Small caption shown next to the tabs. */
    caption?: string;
    /** Match only the exact path (for a tab whose href is a parent route). */
    exact?: readonly string[];
}

export default function SectionTabs({ links, caption, exact = [] }: Props) {
    const pathname = usePathname();
    return (
        <nav className='flex flex-col gap-4 text-left md:flex-row md:items-center md:justify-between'>
            {caption && (
                <span className='text-sm font-semibold text-grey uppercase'>
                    {caption}
                </span>
            )}
            <div className='flex gap-2'>
                {links.map(({ href, label }) => {
                    const active = exact.includes(href)
                        ? pathname === href
                        : isActivePath(pathname, href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? 'page' : undefined}
                            className={`rounded-lg px-4 py-2 font-semibold uppercase ${active ? 'bg-accent-dark text-primary-light' : 'bg-white text-primary-dark hover:bg-accent-light'}`}
                        >
                            {label}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
