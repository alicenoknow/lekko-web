'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React from 'react';
import { FiExternalLink } from 'react-icons/fi';
import { txt } from '@/nls/texts';

interface NavButtonProps {
    title: string;
    link: string;
    external?: boolean;
}

const baseClass = 'mt-4 hover:text-grey lg:mt-0';

export function isActivePath(pathname: string | null, link: string): boolean {
    if (!pathname) return false;
    return pathname === link || pathname.startsWith(`${link}/`);
}

const NavButton: React.FC<NavButtonProps> = ({ title, link, external }) => {
    const pathname = usePathname();

    if (external) {
        return (
            <a
                href={link}
                target='_blank'
                rel='noopener noreferrer'
                className={`${baseClass} flex items-center gap-1 whitespace-nowrap`}
            >
                {title}
                <FiExternalLink aria-hidden className='size-4' />
                <span className='sr-only'>{txt.nav.externalLink}</span>
            </a>
        );
    }

    const active = isActivePath(pathname, link);
    return (
        <Link
            href={link}
            aria-current={active ? 'page' : undefined}
            className={`${baseClass} block whitespace-nowrap lg:inline-block ${active ? 'underline decoration-2 underline-offset-8' : ''}`}
        >
            {title}
        </Link>
    );
};

export default React.memo(NavButton);
