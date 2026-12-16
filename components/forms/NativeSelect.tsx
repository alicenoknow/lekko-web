import type { ComponentPropsWithoutRef } from 'react';
import Chevron from '@/components/ui/Chevron';

export default function NativeSelect({
    className = '',
    ...props
}: ComponentPropsWithoutRef<'select'>) {
    return (
        <span className='relative block min-w-0'>
            <select
                {...props}
                className={`field-input peer appearance-none pr-10 enabled:cursor-pointer forced-colors:appearance-auto forced-colors:pr-3 ${className}`}
            />
            <span className='pointer-events-none absolute inset-y-0 right-3 flex items-center text-fg peer-disabled:text-muted-2 forced-colors:hidden'>
                <Chevron />
            </span>
        </span>
    );
}
