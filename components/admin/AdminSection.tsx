import React from 'react';
import Card from '@/components/ui/Card';
import { FIELD_LABEL_CLASS } from '@/components/forms/FormField';
import NativeSelect from '@/components/forms/NativeSelect';

/** Titled card that groups related fields of an admin form. */
export function AdminSection({
    title,
    children,
    className = '',
}: {
    title: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <Card as='section' className={`flex flex-col gap-4 ${className}`}>
            <h2 className='text-base uppercase'>{title}</h2>
            {children}
        </Card>
    );
}

/** Fields side by side; they wrap when the row gets too narrow. */
export function FieldRow({ children }: { children: React.ReactNode }) {
    return (
        <div className='flex flex-wrap gap-4 *:min-w-0 *:flex-[1_1_200px]'>
            {children}
        </div>
    );
}

interface SelectFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: readonly { value: string; label: string }[];
    /** Adds an empty first option with this text. */
    emptyLabel?: string;
    hint?: string;
}

/** Native select with the same label style as `FormField`. */
export function SelectField({
    id,
    label,
    value,
    onChange,
    options,
    emptyLabel,
    hint,
}: SelectFieldProps) {
    return (
        <div className='flex flex-col gap-1.5 text-left'>
            <label htmlFor={id} className={FIELD_LABEL_CLASS}>
                {label}
            </label>
            <NativeSelect
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
            >
                {emptyLabel !== undefined && (
                    <option value=''>{emptyLabel}</option>
                )}
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </NativeSelect>
            {hint && <p className='text-[13px] text-muted-2'>{hint}</p>}
        </div>
    );
}

/** Row actions of an admin table: plain text links and buttons. */
export const ROW_ACTION_CLASS =
    'inline-flex min-h-11 min-w-11 items-center justify-center text-[13px] font-bold text-link uppercase hover:text-fg hover:underline disabled:opacity-50';
