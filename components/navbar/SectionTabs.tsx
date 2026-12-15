'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isActivePath } from './NavButton';

interface Props {
    links: readonly { href: string; label: string }[];
    /** Names the group for screen readers. */
    label: string;
    /** Small caption shown above the tabs. */
    caption?: string;
    /** Match only the exact path (for a tab whose href is a parent route). */
    exact?: readonly string[];
}

/** Row of section tabs on a rule; wraps on narrow screens. */
export default function SectionTabs({
    links,
    label,
    caption,
    exact = [],
}: Props) {
    const pathname = usePathname();
    return (
        <nav aria-label={label} className='flex flex-col gap-2 text-left'>
            {caption && (
                <span className='text-xs font-bold tracking-[1px] text-muted uppercase'>
                    {caption}
                </span>
            )}
            <ul className='flex flex-wrap gap-0.5 border-b-2 border-fg'>
                {links.map(({ href, label: text }) => {
                    const active = exact.includes(href)
                        ? pathname === href
                        : isActivePath(pathname, href);
                    return (
                        <li key={href}>
                            <Link
                                href={href}
                                aria-current={active ? 'page' : undefined}
                                className={`inline-flex min-h-11 items-center rounded-t-lg px-4 text-sm font-bold uppercase hover:no-underline sm:px-5 sm:text-[15px] ${
                                    active
                                        ? 'bg-ink text-on-dark hover:text-on-dark'
                                        : 'text-fg hover:bg-chip hover:text-fg'
                                }`}
                            >
                                {text}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
