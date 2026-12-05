import { describe, it, expect } from 'vitest';
import { fetchAllPages } from '@/lib/api/common';
import { PaginationInfo } from '@/types/pagination';

const info = (page: number, last: boolean) =>
    ({
        current_page: page,
        next_page: last ? null : page + 1,
        is_last_page: last,
    }) as PaginationInfo;

describe('fetchAllPages', () => {
    it('follows pages until the last one', async () => {
        const calls: number[] = [];
        const items = await fetchAllPages(async (page) => {
            calls.push(page);
            return page === 1
                ? { data: [1, 2], pagination_info: info(1, false) }
                : { data: [3], pagination_info: info(2, true) };
        });
        expect(items).toEqual([1, 2, 3]);
        expect(calls).toEqual([1, 2]);
    });
});
