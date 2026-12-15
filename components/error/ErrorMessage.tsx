import React from 'react';

interface ErrorProps {
    errorMessage: string;
}

/** Inline form error; keeps its line so the form does not jump. */
export const ErrorMessage = (props: ErrorProps) => {
    return (
        <p
            role='alert'
            className='mb-2 min-h-6 text-left text-sm font-bold text-err-2'
        >
            {props.errorMessage}
        </p>
    );
};
