'use client';

import { useMemo, useState } from 'react';
import {
    Combobox,
    ComboboxButton,
    ComboboxInput,
    ComboboxOption,
    ComboboxOptions,
} from '@headlessui/react';
import { FaCheck } from 'react-icons/fa';
import Chevron from '@/components/ui/Chevron';
import { COUNTRIES, filterCountryCodes } from '@/lib/countries';
import { txt } from '@/nls/texts';
import CountryLabel from './CountryLabel';

interface Props {
    selected: string | null;
    label?: string;
    onSelect: (value: string | null) => void;
    emoji?: string;
    disabled?: boolean;
}

export default function CountryDropdown({
    selected,
    label,
    onSelect,
    emoji,
    disabled = false,
}: Props) {
    const [query, setQuery] = useState('');
    const codes = useMemo(() => filterCountryCodes(query), [query]);

    return (
        <div className='relative w-full'>
            {label && (
                <p className='md:text-md my-4 text-sm font-bold text-fg uppercase'>
                    {label}:
                </p>
            )}
            <div className='mb-4 flex flex-row items-center justify-between'>
                {emoji && <span className='mr-4 text-3xl'>{emoji}</span>}
                <Combobox
                    value={selected}
                    onChange={onSelect}
                    onClose={() => setQuery('')}
                    disabled={disabled}
                    immediate
                >
                    <div className='relative w-full'>
                        <ComboboxInput
                            aria-label={label ?? txt.forms.country}
                            placeholder={txt.forms.select}
                            displayValue={(code: string | null) =>
                                code ? (COUNTRIES[code] ?? code) : ''
                            }
                            onChange={(e) => setQuery(e.target.value)}
                            className={`min-h-[44px] w-full rounded-lg border py-2 pr-10 pl-3 text-sm shadow-sm placeholder:text-fg focus:outline-none md:py-4 md:text-lg ${
                                disabled
                                    ? 'bg-chip/25 text-muted-2'
                                    : 'bg-surface text-fg'
                            }`}
                        />
                        <ComboboxButton className='group absolute inset-y-0 right-0 flex items-center px-3'>
                            <Chevron className='group-data-open:rotate-180' />
                        </ComboboxButton>
                    </div>
                    <ComboboxOptions
                        anchor='bottom start'
                        className='z-50 mt-1 max-h-60 w-[var(--input-width)] overflow-auto rounded-lg border bg-surface text-sm shadow-lg [--anchor-max-height:240px] empty:invisible focus:outline-none'
                    >
                        {!query && (
                            <ComboboxOption
                                value={null}
                                className='cursor-pointer px-4 py-3 data-focus:bg-ground/40'
                            >
                                {txt.forms.select}
                            </ComboboxOption>
                        )}
                        {codes.map((code) => (
                            <ComboboxOption
                                key={code}
                                value={code}
                                className='cursor-pointer px-4 py-3 data-focus:bg-ground/40'
                            >
                                {({ selected }) => (
                                    <div className='flex items-center justify-between'>
                                        <CountryLabel
                                            code={code}
                                            forceFullName
                                        />
                                        {selected && (
                                            <FaCheck className='h-4 w-4 text-fg' />
                                        )}
                                    </div>
                                )}
                            </ComboboxOption>
                        ))}
                    </ComboboxOptions>
                </Combobox>
            </div>
        </div>
    );
}
