import Link from 'next/link';
import { PaginationInfo } from '@/types/pagination';
import { txt } from '@/nls/texts';

const BOX =
    'flex h-11 min-w-11 items-center justify-center rounded-lg px-3 font-bold';
const LINK = `${BOX} border border-line bg-surface text-link hover:border-link hover:no-underline`;

/** Pages to show: first, last and the neighbours of the current one. */
export function pageWindow(current: number, total: number): (number | null)[] {
    const pages: (number | null)[] = [];
    for (let page = 1; page <= total; page++) {
        if (page === 1 || page === total || Math.abs(page - current) <= 1)
            pages.push(page);
        else if (pages[pages.length - 1] !== null) pages.push(null);
    }
    return pages;
}

interface Props {
    pagination: PaginationInfo;
    /** Builds the URL of a page; plain links keep every page crawlable. */
    hrefFor: (page: number) => string;
}

export default function PaginationLinks({ pagination, hrefFor }: Props) {
    const { total_pages, current_page, prev_page, next_page } = pagination;

    return (
        <nav aria-label={txt.pagination.label}>
            <ul className='flex flex-wrap items-center justify-center gap-2'>
                {prev_page !== null && (
                    <li>
                        <Link
                            href={hrefFor(prev_page)}
                            rel='prev'
                            aria-label={txt.pagination.prev}
                            className={`${LINK} text-sm uppercase`}
                        >
                            <span aria-hidden>←&nbsp;</span>
                            {txt.pagination.prevLong}
                        </Link>
                    </li>
                )}
                {pageWindow(current_page, total_pages).map((page, index) =>
                    page === null ? (
                        <li key={`gap-${index}`} aria-hidden className='px-1'>
                            …
                        </li>
                    ) : page === current_page ? (
                        <li key={page}>
                            <span
                                aria-current='page'
                                aria-label={txt.pagination.page.replace(
                                    '{page}',
                                    String(page)
                                )}
                                className={`${BOX} bg-ink text-on-dark`}
                            >
                                {page}
                            </span>
                        </li>
                    ) : (
                        <li key={page}>
                            <Link
                                href={hrefFor(page)}
                                aria-label={txt.pagination.page.replace(
                                    '{page}',
                                    String(page)
                                )}
                                className={LINK}
                            >
                                {page}
                            </Link>
                        </li>
                    )
                )}
                {next_page !== null && (
                    <li>
                        <Link
                            href={hrefFor(next_page)}
                            rel='next'
                            aria-label={txt.pagination.next}
                            className={`${LINK} text-sm uppercase`}
                        >
                            {txt.pagination.nextLong}
                            <span aria-hidden>&nbsp;→</span>
                        </Link>
                    </li>
                )}
            </ul>
        </nav>
    );
}
