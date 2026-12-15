import React from 'react';
import Spinner from '../Spinner';

interface ActionIconProps {
    label: string | React.ReactNode;
    disabled?: boolean;
    loading?: boolean;
    onClick: () => void;
    className?: string;
    variant?: 'default' | 'danger';
    ariaLabel?: string;
}

/** Square icon button, 44 px so it is easy to tap. */
const ActionIcon = React.memo<ActionIconProps>(function ActionIcon({
    disabled,
    loading,
    label,
    onClick,
    className = '',
    variant = 'default',
    ariaLabel,
}) {
    const tone =
        variant === 'danger'
            ? 'border-err-2 bg-surface text-err-2 enabled:hover:bg-err-2 enabled:hover:text-surface'
            : 'border-link bg-surface text-link enabled:hover:bg-accent enabled:hover:text-on-dark';
    return (
        <button
            type='button'
            aria-label={ariaLabel}
            title={ariaLabel}
            disabled={disabled || loading}
            className={`inline-flex size-11 flex-none items-center justify-center rounded-lg border text-lg select-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:text-current ${tone} ${className}`}
            onClick={onClick}
        >
            {loading ? <Spinner small /> : label}
        </button>
    );
});

export default ActionIcon;
