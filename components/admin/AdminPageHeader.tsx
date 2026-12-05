import Link from 'next/link';
import { FaArrowLeft, FaPlus } from 'react-icons/fa';
import { txt } from '@/nls/texts';

interface Props {
    title: string;
    /** Shows an "add" link to this href. */
    addHref?: string;
    /** Shows a "back to list" link to this href. */
    backHref?: string;
}

export default function AdminPageHeader({ title, addHref, backHref }: Props) {
    return (
        <div className='flex flex-col gap-4 text-left'>
            {backHref && (
                <Link
                    href={backHref}
                    className='flex items-center gap-2 self-start text-sm font-semibold uppercase hover:text-grey'
                >
                    <FaArrowLeft /> {txt.admin.back}
                </Link>
            )}
            <div className='flex items-center justify-between gap-4'>
                <h1 className='text-2xl font-bold md:text-3xl'>{title}</h1>
                {addHref && (
                    <Link
                        href={addHref}
                        className='flex items-center gap-2 rounded-lg bg-accent-dark px-4 py-2 font-extrabold text-primary-light uppercase hover:bg-accent-dark/70'
                    >
                        <FaPlus aria-hidden /> {txt.admin.add}
                    </Link>
                )}
            </div>
        </div>
    );
}
