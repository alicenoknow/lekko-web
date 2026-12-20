import { afterEach, describe, expect, it, vi } from 'vitest';
import axios, { AxiosError, AxiosHeaders } from 'axios';
import { txt } from '@/nls/texts';
import type { AthleteImportResult } from '@/types/athletes';

const t = txt.admin.athletes;

async function loadAthletesApi() {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://api.test');
    vi.resetModules();
    return import('../api/athletes');
}

afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.resetModules();
});

const rows = [
    {
        wa_id: '14535586',
        first_name: 'Ewa',
        last_name: 'Swoboda',
        country: 'POL',
        gender: 'F',
        disciplines: ['100m', '200m'],
    },
    {
        wa_id: '',
        first_name: 'Bez',
        last_name: 'Identyfikatora',
        country: 'POL',
        gender: 'M',
    },
    {
        wa_id: '2',
        first_name: 'Anna',
        last_name: 'Nieznana',
        country: 'POL',
        gender: 'F',
        disciplines: ['Quidditch'],
    },
];

const result: AthleteImportResult = {
    created: 1,
    updated: 0,
    skipped: 2,
    errors: [
        { index: 1, wa_id: '', error: 'wa_id is required' },
        { index: 2, wa_id: '2', error: 'unknown discipline: Quidditch' },
    ],
};

function errorResponse(status: number, data: unknown) {
    return new AxiosError(
        'Request failed',
        String(status),
        undefined,
        undefined,
        {
            status,
            statusText: '',
            data,
            headers: {},
            config: { headers: new AxiosHeaders() },
        }
    );
}

describe('importAthletes', () => {
    it('posts the rows with the token and returns the summary', async () => {
        const { importAthletes } = await loadAthletesApi();
        const post = vi
            .spyOn(axios, 'post')
            .mockResolvedValue({ data: result });

        await expect(importAthletes(rows, 'jwt')).resolves.toEqual(result);
        expect(post).toHaveBeenCalledWith(
            'https://api.test/api/v1/admin/athletes/import',
            rows,
            { headers: { Authorization: 'Bearer jwt' } }
        );
    });

    it('sends the wrapped form unchanged', async () => {
        const { importAthletes } = await loadAthletesApi();
        const post = vi
            .spyOn(axios, 'post')
            .mockResolvedValue({ data: result });

        await importAthletes({ athletes: rows }, 'jwt');
        expect(post.mock.calls[0]![1]).toEqual({ athletes: rows });
    });

    it('rejects with a Polish message when the user is not an admin', async () => {
        const { importAthletes } = await loadAthletesApi();
        vi.spyOn(axios, 'post').mockRejectedValue(
            errorResponse(401, {
                error_type: 'auth_error',
                details: 'user is unauthorized to perform this action',
            })
        );

        await expect(importAthletes(rows, 'jwt')).rejects.toBe(
            txt.errors.forbidden
        );
    });

    it('rejects with a Polish message for a body the backend refuses', async () => {
        const { importAthletes } = await loadAthletesApi();
        vi.spyOn(axios, 'post').mockRejectedValue(
            errorResponse(400, {
                error_type: 'validation_error',
                details: [
                    {
                        error_type: 'validation_error',
                        details: 'must be of type string',
                        path: ['wa_id'],
                    },
                ],
            })
        );

        await expect(importAthletes(rows, 'jwt')).rejects.toBe(
            txt.errors.validation
        );
    });
});

describe('parseAthleteImport', () => {
    it('accepts an array and the wrapped form', async () => {
        const { parseAthleteImport } = await loadAthletesApi();
        expect(parseAthleteImport(JSON.stringify(rows))).toEqual(rows);
        expect(parseAthleteImport(JSON.stringify({ athletes: rows }))).toEqual({
            athletes: rows,
        });
    });

    it('rejects text that is not JSON', async () => {
        const { parseAthleteImport } = await loadAthletesApi();
        expect(parseAthleteImport('wa_id;first_name')).toBe(t.invalidJson);
    });

    it('rejects JSON without a list of athletes', async () => {
        const { parseAthleteImport } = await loadAthletesApi();
        expect(parseAthleteImport('{"rows": []}')).toBe(t.invalidFormat);
        expect(parseAthleteImport('{"athletes": "all"}')).toBe(t.invalidFormat);
        expect(parseAthleteImport('null')).toBe(t.invalidFormat);
        expect(parseAthleteImport('"athletes"')).toBe(t.invalidFormat);
    });
});

describe('athleteImportErrorMessage', () => {
    it('translates the row errors of the backend', async () => {
        const { athleteImportErrorMessage } = await loadAthletesApi();
        expect(athleteImportErrorMessage('wa_id is required')).toBe(
            'Brak wa_id.'
        );
        expect(athleteImportErrorMessage('gender must be M or F')).toBe(
            'Płeć musi być M lub F.'
        );
        expect(athleteImportErrorMessage('unknown discipline: Quidditch')).toBe(
            'Nieznana konkurencja: Quidditch'
        );
    });

    it('shows an unknown error as sent', async () => {
        const { athleteImportErrorMessage } = await loadAthletesApi();
        expect(athleteImportErrorMessage('something new')).toBe(
            'something new'
        );
    });
});
