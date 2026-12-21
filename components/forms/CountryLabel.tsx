import { countryFlagCode, countryName } from '@/lib/countries';
import { txt } from '@/nls/texts';
import React from 'react';
import Flag from 'react-world-flags';

interface Props {
    code: string;
    isLarge?: boolean;
    emoji?: string;
    label?: string | undefined;
    forceFullName?: boolean;
}

function CountryLabel({
    code,
    emoji,
    isLarge = false,
    label,
    forceFullName = false,
}: Props) {
    const name = countryName(code);
    return (
        <div className='flex flex-col gap-2'>
            {label && (
                <p className='md:text-md text-sm font-bold text-fg uppercase'>
                    {label}:
                </p>
            )}
            <div
                className='flex flex-row items-center gap-2'
                aria-label={`${txt.forms.country}: ${name}`}
            >
                {emoji && <span className='mr-4 text-3xl'>{emoji}</span>}
                <Flag
                    className='h-6 w-6'
                    code={countryFlagCode(code)}
                    alt={name}
                />
                <span className={isLarge ? 'semibold text-xl uppercase' : ''}>
                    {forceFullName ? (
                        name
                    ) : (
                        <>
                            <span className='sm:hidden'>{code}</span>
                            <span className='hidden sm:inline'>{name}</span>
                        </>
                    )}
                </span>
            </div>
        </div>
    );
}

export default React.memo(CountryLabel);
