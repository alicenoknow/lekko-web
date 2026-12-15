import Link from 'next/link';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { PaginationInfo } from '@/types/pagination';
import { txt } from '@/nls/texts';

const linkClass =
    'rounded-lg bg-accent-dark p-2 text-xl font-extrabold select-none hover:bg-accent-dark/70';

interface Props {
    pagination: PaginationInfo;
    /** Builds the URL of a page; plain links keep every page crawlable. */
    hrefFor: (page: number) => string;
}

export default function PaginationLinks({ pagination, hrefFor }: Props) {
    const { total_pages, current_page, prev_page, next_page } = pagination;

    return (
        <nav
            aria-label={txt.pagination.label}
            className='mt-6 flex items-center justify-center gap-4'
        >
            {prev_page !== null && (
                <Link
                    href={hrefFor(prev_page)}
                    rel='prev'
                    aria-label={txt.pagination.prev}
                    title={txt.pagination.prev}
                    className={linkClass}
                >
                    <FaArrowLeft aria-hidden />
                </Link>
            )}
            <span className='px-4 py-2'>
                {txt.events.page} {current_page} {txt.events.from} {total_pages}
            </span>
            {next_page !== null && (
                <Link
                    href={hrefFor(next_page)}
                    rel='next'
                    aria-label={txt.pagination.next}
                    title={txt.pagination.next}
                    className={linkClass}
                >
                    <FaArrowRight aria-hidden />
                </Link>
            )}
        </nav>
    );
}
