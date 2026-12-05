'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { txt } from '@/nls/texts';

const LINKS = [
    { href: '/admin/news', label: txt.admin.news.title },
    { href: '/admin/calendar', label: txt.admin.calendar.title },
];

export default function AdminNav() {
    const pathname = usePathname();
    return (
        <nav className='flex flex-col gap-4 text-left md:flex-row md:items-center md:justify-between'>
            <span className='text-sm font-semibold text-grey uppercase'>
                {txt.admin.title}
            </span>
            <div className='flex gap-2'>
                {LINKS.map(({ href, label }) => {
                    const active = pathname.startsWith(href);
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
