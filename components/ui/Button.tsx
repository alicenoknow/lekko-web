import Link from 'next/link';
import React from 'react';
import Spinner from '@/components/Spinner';

export type ButtonVariant = 'primary' | 'lime' | 'outline' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
    'inline-flex items-center justify-center gap-2 rounded-lg text-center font-bold uppercase select-none hover:no-underline disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS: Record<ButtonVariant, string> = {
    primary:
        'border border-accent bg-accent text-on-dark hover:bg-ink hover:border-ink hover:text-on-dark',
    lime: 'border border-lime bg-lime text-on-lime hover:bg-on-dark hover:border-on-dark hover:text-on-lime',
    outline:
        'border border-link text-link hover:bg-accent hover:border-accent hover:text-on-dark',
    danger: 'border border-err-2 text-err-2 hover:bg-err-2 hover:text-surface',
    ghost: 'border border-line bg-surface text-fg hover:bg-surface-2 hover:text-fg',
};

const SIZES: Record<ButtonSize, string> = {
    sm: 'min-h-11 px-3.5 py-2.5 text-[13px]',
    md: 'min-h-11 px-4 py-3 text-sm',
    lg: 'min-h-12 px-7 py-3.5 text-base',
};

export function buttonClass(
    variant: ButtonVariant = 'primary',
    size: ButtonSize = 'md',
    className = ''
): string {
    return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant | undefined;
    size?: ButtonSize | undefined;
    loading?: boolean | undefined;
}

export function Button({
    variant,
    size,
    loading,
    className,
    children,
    type = 'button',
    disabled,
    ...rest
}: ButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            className={buttonClass(variant, size, className)}
            {...rest}
        >
            {loading ? <Spinner small /> : children}
        </button>
    );
}

interface ButtonLinkProps {
    href: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
    /** Opens in a new tab with a safe `rel`. */
    external?: boolean;
    children: React.ReactNode;
}

export function ButtonLink({
    href,
    variant,
    size,
    className,
    external,
    children,
}: ButtonLinkProps) {
    const classes = buttonClass(variant, size, className);
    if (external)
        return (
            <a
                href={href}
                target='_blank'
                rel='noopener noreferrer'
                className={classes}
            >
                {children}
            </a>
        );
    return (
        <Link href={href} className={classes}>
            {children}
        </Link>
    );
}
