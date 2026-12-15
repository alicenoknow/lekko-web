import Link from 'next/link';
import React from 'react';
import { buttonClass } from '@/components/ui/Button';
import { txt } from '@/nls/texts';

interface Props {
    title: string;
    /** Shows an "add" link to this href. */
    addHref?: string;
    addLabel?: string;
    /** Shows a "back to list" link to this href. */
    backHref?: string;
    /** Extra buttons next to the title. */
    children?: React.ReactNode;
}

export default function AdminPageHeader({
    title,
    addHref,
    addLabel = txt.admin.add,
    backHref,
    children,
}: Props) {
    return (
        <header className='flex flex-col gap-1 text-left'>
            {backHref && (
                <Link
                    href={backHref}
                    className='inline-flex min-h-11 items-center self-start text-sm font-bold uppercase'
                >
                    <span aria-hidden>←&nbsp;</span>
                    {txt.admin.back}
                </Link>
            )}
            <div className='flex flex-wrap items-center justify-between gap-3'>
                <h1 className='text-[30px] leading-tight'>{title}</h1>
                <div className='flex flex-wrap items-center gap-2'>
                    {children}
                    {addHref && (
                        <Link href={addHref} className={buttonClass()}>
                            <span aria-hidden>+</span> {addLabel}
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}
