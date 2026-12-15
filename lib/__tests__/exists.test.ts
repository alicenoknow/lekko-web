import { describe, expect, it } from 'vitest';
import { detailPageExists } from '../api/exists';

describe('detailPageExists (mock)', () => {
    it('knows venue and published article slugs', async () => {
        expect(await detailPageExists('/stadiony/stadion-slaski')).toBe(true);
        expect(await detailPageExists('/aktualnosci/nowe-typy-pytan')).toBe(
            true
        );
    });

    it('reports unknown slugs and drafts as missing', async () => {
        expect(await detailPageExists('/stadiony/nie-ma')).toBe(false);
        expect(await detailPageExists('/aktualnosci/nie-ma')).toBe(false);
        expect(
            await detailPageExists('/aktualnosci/kalendarz-sezonu-2027')
        ).toBe(false);
    });

    it('leaves every other path alone', async () => {
        for (const path of [
            '/',
            '/stadiony',
            '/aktualnosci',
            '/stadiony/a/b',
            '/typer/event/1',
            '/stadiony/%E0%A4%A',
        ])
            expect(await detailPageExists(path)).toBe(true);
    });
});
