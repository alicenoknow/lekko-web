'use client';

import Link from 'next/link';
import React from 'react';
import { FiExternalLink } from 'react-icons/fi';
import { txt } from '@/nls/texts';

interface NavButtonProps {
    title: string;
    link: string;
    external?: boolean;
}

const className = 'mt-4 block hover:text-grey md:mt-0 md:inline-block';

const NavButton: React.FC<NavButtonProps> = ({ title, link, external }) => {
    if (external) {
        return (
            <a
                href={link}
                target='_blank'
                rel='noopener noreferrer'
                className={`${className} md:inline-flex md:items-center md:gap-1`}
            >
                {title}
                <FiExternalLink aria-hidden className='inline size-4' />
                <span className='sr-only'>{txt.nav.externalLink}</span>
            </a>
        );
    }
    return (
        <Link href={link} className={className}>
            {title}
        </Link>
    );
};

export default React.memo(NavButton);
