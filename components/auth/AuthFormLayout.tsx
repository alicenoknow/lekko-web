'use client';

import React from 'react';
import Card from '@/components/ui/Card';

interface AuthFormLayoutProps {
    title: string;
    /** Small caption above the title, e.g. the step. */
    eyebrow?: string;
    lead?: string;
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    actions: React.ReactNode;
    /** Line under the buttons, e.g. the link to the other form. */
    footer?: React.ReactNode;
    children: React.ReactNode;
}

/** Card with a titled form, used by login and registration. */
export function AuthFormLayout({
    title,
    eyebrow,
    lead,
    onSubmit,
    actions,
    footer,
    children,
}: AuthFormLayoutProps) {
    return (
        <Card as='section' padding='lg' className='flex-[1_1_400px]'>
            <form
                noValidate
                className='flex flex-col gap-4'
                onSubmit={onSubmit}
            >
                {eyebrow && (
                    <p className='text-xs font-bold tracking-[1px] text-muted uppercase'>
                        {eyebrow}
                    </p>
                )}
                <h1 className='text-[30px] leading-tight uppercase'>{title}</h1>
                {lead && (
                    <p className='text-[15px] leading-normal text-muted-2'>
                        {lead}
                    </p>
                )}
                {children}
                <div className='flex flex-col gap-2'>{actions}</div>
                {footer && <p className='text-center text-[15px]'>{footer}</p>}
            </form>
        </Card>
    );
}
