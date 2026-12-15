import Link from 'next/link';
import React from 'react';

interface Props {
    href: string;
    external?: boolean;
    className?: string;
    children: React.ReactNode;
}

/** Uppercase text link with a trailing arrow; tall enough to tap. */
export default function ArrowLink({
    href,
    external,
    className = '',
    children,
}: Props) {
    const classes = `inline-flex min-h-11 items-center gap-1 text-sm font-bold uppercase ${className}`;
    const content = (
        <>
            {children} <span aria-hidden>→</span>
        </>
    );
    if (external)
        return (
            <a
                href={href}
                target='_blank'
                rel='noopener noreferrer'
                className={classes}
            >
                {content}
            </a>
        );
    return (
        <Link href={href} className={classes}>
            {content}
        </Link>
    );
}
