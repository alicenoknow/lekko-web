import { afterEach, describe, it, expect, vi } from 'vitest';
import { fetchAllPages } from '@/lib/api/common';
import { PaginationInfo } from '@/types/pagination';

const info = (page: number, last: boolean) =>
    ({
        current_page: page,
        next_page: last ? null : page + 1,
        is_last_page: last,
    }) as PaginationInfo;

describe('fetchAllPages', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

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

    it('requests the page the backend names as next', async () => {
        const calls: number[] = [];
        const items = await fetchAllPages(async (page) => {
            calls.push(page);
            return page === 1
                ? {
                      data: ['a'],
                      pagination_info: { ...info(1, false), next_page: 3 },
                  }
                : { data: ['c'], pagination_info: info(3, true) };
        });
        expect(items).toEqual(['a', 'c']);
        expect(calls).toEqual([1, 3]);
    });

    it('logs an error and returns what it has when the page limit cuts it short', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        const calls: number[] = [];
        const items = await fetchAllPages(async (page) => {
            calls.push(page);
            return { data: [page], pagination_info: info(page, false) };
        }, 3);
        expect(items).toEqual([1, 2, 3]);
        expect(calls).toEqual([1, 2, 3]);
        expect(error).toHaveBeenCalledTimes(1);
        expect(error).toHaveBeenCalledWith(expect.stringContaining('3 pages'));
    });

    it('does not log when the last page falls exactly on the limit', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {});
        const items = await fetchAllPages(
            async (page) => ({
                data: [page],
                pagination_info: info(page, page === 3),
            }),
            3
        );
        expect(items).toEqual([1, 2, 3]);
        expect(error).not.toHaveBeenCalled();
    });
});
