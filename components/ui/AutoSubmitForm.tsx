'use client';

import React from 'react';

type Props = Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onChange'>;

/**
 * GET form that submits as soon as one of its selects changes. Without
 * JavaScript it is a plain form: put the submit button in `<noscript>`.
 */
export default function AutoSubmitForm({ children, ...rest }: Props) {
    return (
        <form
            {...rest}
            onChange={(event) => {
                if (event.target instanceof HTMLSelectElement)
                    event.currentTarget.requestSubmit();
            }}
        >
            {children}
        </form>
    );
}
