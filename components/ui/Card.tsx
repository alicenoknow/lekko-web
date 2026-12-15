import React from 'react';

type Tag = 'div' | 'article' | 'section' | 'li' | 'aside';

interface Props extends React.HTMLAttributes<HTMLElement> {
    as?: Tag;
    /** `dark` is the ink panel that looks the same in both themes. */
    tone?: 'surface' | 'dark';
    padding?: 'none' | 'md' | 'lg';
}

const PADDING = { none: '', md: 'p-5', lg: 'p-6 sm:p-7' };

export default function Card({
    as: Component = 'div',
    tone = 'surface',
    padding = 'md',
    className = '',
    ...rest
}: Props) {
    const toneClass =
        tone === 'dark' ? 'on-dark' : 'border border-line bg-surface';
    return (
        <Component
            className={`min-w-0 rounded-xl ${toneClass} ${PADDING[padding]} ${className}`}
            {...rest}
        />
    );
}
