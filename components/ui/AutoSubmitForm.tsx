'use client';

import Form, { type FormProps } from 'next/form';

type Props = Omit<FormProps, 'action' | 'onChange'> & { action: string };

/**
 * GET form that submits as soon as one of its selects changes. Without
 * JavaScript it is a plain form: put the submit button in `<noscript>`.
 */
export default function AutoSubmitForm({ children, ...rest }: Props) {
    return (
        <Form
            {...rest}
            onChange={(event) => {
                if (event.target instanceof HTMLSelectElement)
                    event.currentTarget.requestSubmit();
            }}
        >
            {children}
        </Form>
    );
}
