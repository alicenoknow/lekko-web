import React from 'react';

const WIDTHS = {
    wide: 'max-w-[1120px]',
    medium: 'max-w-[960px]',
    narrow: 'max-w-[760px]',
    form: 'max-w-[480px]',
};

interface PageProps {
    width?: keyof typeof WIDTHS;
    className?: string;
    children: React.ReactNode;
}

/** Centered page column with the gutters every screen shares. */
export function Page({ width = 'wide', className = '', children }: PageProps) {
    return (
        <div
            className={`mx-auto flex w-full flex-col gap-7 px-4 pt-8 pb-16 text-left sm:px-6 sm:pt-10 ${WIDTHS[width]} ${className}`}
        >
            {children}
        </div>
    );
}

interface PageHeaderProps {
    title: React.ReactNode;
    lead?: React.ReactNode;
    children?: React.ReactNode;
}

export function PageHeader({ title, lead, children }: PageHeaderProps) {
    return (
        <header className='flex flex-col gap-3'>
            <h1 className='text-[32px] leading-tight uppercase sm:text-[40px]'>
                {title}
            </h1>
            {lead && (
                <p className='max-w-[720px] text-[17px] leading-normal text-muted'>
                    {lead}
                </p>
            )}
            {children}
        </header>
    );
}

interface SectionHeaderProps {
    title: React.ReactNode;
    id?: string;
    /** Smaller heading used inside pages below the hero level. */
    size?: 'lg' | 'md';
    children?: React.ReactNode;
}

export function SectionHeader({
    title,
    id,
    size = 'lg',
    children,
}: SectionHeaderProps) {
    return (
        <div className='flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1'>
            <h2
                id={id}
                className={`uppercase ${size === 'lg' ? 'text-2xl sm:text-[28px]' : 'text-xl'}`}
            >
                {title}
            </h2>
            {children}
        </div>
    );
}
