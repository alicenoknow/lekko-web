'use client';

import React from 'react';

interface FormFieldProps {
    id: string;
    value: string | number;
    onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => void;
    onFocus?: (
        e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => void;
    onBlur?: (
        e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => void;
    label?: string;
    type?: string;
    required?: boolean;
    multiline?: boolean;
    rows?: number;
    emoji?: string | undefined;
    placeholder?: string;
    /** Short help text under the field. */
    hint?: React.ReactNode;
    autoComplete?: string;
    /** Id of a `<datalist>` with suggestions. */
    list?: string;
    inputRef?: React.Ref<HTMLInputElement | HTMLTextAreaElement>;
    className?: string;
}

export const FIELD_LABEL_CLASS =
    'text-[13px] font-bold tracking-[0.3px] text-muted uppercase';

/** Labelled text field: label on top, input, optional hint. */
const FormField: React.FC<FormFieldProps> = ({
    id,
    value,
    onChange,
    onFocus,
    onBlur,
    label,
    type = 'text',
    required = false,
    multiline = false,
    rows = 4,
    emoji,
    placeholder,
    hint,
    autoComplete,
    list,
    inputRef,
    className = 'mb-4',
}) => {
    const shared = {
        id,
        className: 'field-input',
        value: value ?? '',
        onChange,
        onFocus,
        onBlur,
        required,
        placeholder,
        autoComplete,
        'aria-describedby': hint ? `${id}-hint` : undefined,
    };
    return (
        <div
            className={`flex w-full gap-3 text-left ${emoji ? 'items-end' : 'items-start'} ${className}`}
        >
            {emoji && (
                <span aria-hidden className='pb-1.5 text-3xl'>
                    {emoji}
                </span>
            )}
            <div className='flex w-full min-w-0 flex-col gap-1.5'>
                {label && (
                    <label htmlFor={id} className={FIELD_LABEL_CLASS}>
                        {label}
                        {required && (
                            <span aria-hidden className='ml-1 text-err-2'>
                                *
                            </span>
                        )}
                    </label>
                )}
                {multiline ? (
                    <textarea
                        {...shared}
                        ref={inputRef as React.Ref<HTMLTextAreaElement>}
                        rows={rows}
                    />
                ) : (
                    <input
                        {...shared}
                        ref={inputRef as React.Ref<HTMLInputElement>}
                        type={type}
                        list={list}
                    />
                )}
                {hint && (
                    <p id={`${id}-hint`} className='text-[13px] text-muted-2'>
                        {hint}
                    </p>
                )}
            </div>
        </div>
    );
};

export default React.memo(FormField);
