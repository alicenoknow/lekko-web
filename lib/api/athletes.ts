import {
    Athlete,
    AthleteImportPayload,
    AthleteImportResult,
    Athletes,
    AthletesParams,
} from '@/types/athletes';
import axios from 'axios';
import { txt } from '@/nls/texts';
import { apiRequest, getAuthConfig, handleError, isApiError } from './common';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

export async function fetchAthleteById(
    id: number,
    token: string
): Promise<Athlete> {
    const res = await axios.get(
        `${API_URL}/api/v1/athletes/${id}`,
        getAuthConfig(token)
    );
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}

export async function fetchAthletes(
    search: string,
    token: string,
    discipline_ids?: string[],
    country?: string | null,
    gender?: string | null,
    page = 1
): Promise<Athletes> {
    const params: AthletesParams = {
        search,
        page_no: page,
        order_by: 'last_name',
        order_dir: 'asc',
    };

    if (discipline_ids && discipline_ids.length > 0) {
        params['discipline_ids'] = discipline_ids.join(',');
    }
    if (country) params.country = country;
    if (gender) params.gender = gender;

    const res = await axios.get(`${API_URL}/api/v1/athletes`, {
        ...getAuthConfig(token),
        params,
    });

    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}

export async function importAthletes(
    payload: AthleteImportPayload,
    token: string
): Promise<AthleteImportResult> {
    return apiRequest<AthleteImportResult>(() =>
        axios.post(
            `${API_URL}/api/v1/admin/athletes/import`,
            payload,
            getAuthConfig(token)
        )
    );
}

/** Returns the parsed payload, or a Polish error message. */
export function parseAthleteImport(
    text: string
): AthleteImportPayload | string {
    let parsed: unknown;
    try {
        parsed = JSON.parse(text);
    } catch {
        return txt.admin.athletes.invalidJson;
    }
    const rows = Array.isArray(parsed)
        ? parsed
        : (parsed as { athletes?: unknown } | null)?.athletes;
    if (!Array.isArray(rows)) return txt.admin.athletes.invalidFormat;
    return parsed as AthleteImportPayload;
}

const UNKNOWN_DISCIPLINE = 'unknown discipline: ';

/** Polish text for a row error of the import; unknown ones are shown as sent. */
export function athleteImportErrorMessage(error: string): string {
    const messages = txt.admin.athletes.rowErrors;
    if (error.startsWith(UNKNOWN_DISCIPLINE))
        return messages['unknown discipline'].replace(
            '{name}',
            error.slice(UNKNOWN_DISCIPLINE.length)
        );
    return messages[error as keyof typeof messages] ?? error;
}
