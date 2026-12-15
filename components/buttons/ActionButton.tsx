import React from 'react';
import { Button, ButtonVariant } from '@/components/ui/Button';

interface ActionButtonProps {
    label: string | React.ReactNode;
    disabled?: boolean;
    loading?: boolean;
    onClick?: () => void;
    type?: 'button' | 'submit' | 'reset';
    variant?: ButtonVariant;
    className?: string;
}

/** Main form button; a thin wrapper kept for the existing call sites. */
const ActionButton = React.memo<ActionButtonProps>(function ActionButton({
    disabled,
    loading,
    label,
    onClick,
    type = 'button',
    variant = 'primary',
    className,
}) {
    return (
        <Button
            type={type}
            variant={variant}
            disabled={disabled}
            loading={loading}
            onClick={onClick}
            className={`text-[15px] ${className ?? ''}`}
        >
            {label}
        </Button>
    );
});

export default ActionButton;
