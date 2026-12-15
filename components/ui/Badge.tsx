import React from 'react';

export type BadgeTone = 'lime' | 'accent' | 'warn' | 'ok' | 'chip' | 'violet';

const TONES: Record<BadgeTone, string> = {
    lime: 'bg-lime text-on-lime',
    accent: 'bg-accent text-on-dark',
    warn: 'bg-warn text-fg',
    ok: 'bg-ok text-fg',
    chip: 'bg-chip text-fg',
    violet: 'bg-violet text-on-lime',
};

interface Props {
    tone?: BadgeTone;
    className?: string;
    children: React.ReactNode;
}

/** Small uppercase label: article category, competition tier, status. */
export default function Badge({
    tone = 'chip',
    className = '',
    children,
}: Props) {
    return (
        <span
            className={`inline-block rounded-md px-2 py-[3px] text-xs font-bold uppercase ${TONES[tone]} ${className}`}
        >
            {children}
        </span>
    );
}
