import { afterEach, describe, expect, it, vi } from 'vitest';

async function registrationOpen() {
    vi.resetModules();
    return (await import('../features')).REGISTRATION_OPEN;
}

describe('REGISTRATION_OPEN', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('is on when NEXT_PUBLIC_REGISTRATION_OPEN is true', async () => {
        vi.stubEnv('NEXT_PUBLIC_REGISTRATION_OPEN', 'true');
        expect(await registrationOpen()).toBe(true);
    });

    it('is off when NEXT_PUBLIC_REGISTRATION_OPEN is false', async () => {
        vi.stubEnv('NEXT_PUBLIC_REGISTRATION_OPEN', 'false');
        expect(await registrationOpen()).toBe(false);
    });

    it('is off when NEXT_PUBLIC_REGISTRATION_OPEN is not set', async () => {
        vi.stubEnv('NEXT_PUBLIC_REGISTRATION_OPEN', undefined);
        expect(await registrationOpen()).toBe(false);
    });
});
