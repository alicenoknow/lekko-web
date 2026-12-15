'use client';

import { useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { PaginationInfo } from '@/types/pagination';
import { txt } from '@/nls/texts';

interface PaginationProps {
    pagination: PaginationInfo;
    changePage: (page: number) => void;
}

export default function Pagination({
    pagination,
    changePage,
}: PaginationProps) {
    const { total_pages, current_page, is_first_page, is_last_page } =
        pagination;

    const go = useCallback(
        (page: number) => {
            changePage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        [changePage]
    );

    return (
        <nav
            aria-label={txt.pagination.label}
            className='mt-2 flex flex-wrap items-center justify-center gap-3'
        >
            <Button
                variant='outline'
                size='sm'
                disabled={is_first_page}
                onClick={() => go(current_page - 1)}
            >
                <span aria-hidden>←</span> {txt.pagination.prev}
            </Button>
            <span className='px-2 text-sm text-muted'>
                {txt.events.page} {current_page} {txt.events.from} {total_pages}
            </span>
            <Button
                variant='outline'
                size='sm'
                disabled={is_last_page}
                onClick={() => go(current_page + 1)}
            >
                {txt.pagination.next} <span aria-hidden>→</span>
            </Button>
        </nav>
    );
}
