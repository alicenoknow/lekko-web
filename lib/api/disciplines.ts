import { Discipline, DisciplineInput, Disciplines } from '@/types/disciplines';
import axios from 'axios';
import {
    ALL_PAGES_PER_PAGE,
    apiRequest,
    EmptyResponse,
    fetchAllPages,
    getAuthConfig,
    isApiError,
    handleError,
} from './common';

const API_URL = process.env.NEXT_PUBLIC_SERVER_URL;

/** Every discipline by name. The backend caps `per_page` at 100. */
export async function fetchDisciplines(token: string): Promise<Disciplines> {
    const data = await fetchAllPages(async (page) => {
        const res = await axios.get<Disciplines>(
            `${API_URL}/api/v1/disciplines`,
            {
                ...getAuthConfig(token),
                params: {
                    page_no: page,
                    per_page: ALL_PAGES_PER_PAGE,
                    order_by: 'name',
                    order_dir: 'asc',
                },
            }
        );
        if (isApiError(res.data)) throw handleError(res.data);
        return res.data;
    });
    return { data };
}

export async function fetchDisciplineById(
    token: string,
    id: number
): Promise<Discipline> {
    const res = await axios.get(
        `${API_URL}/api/v1/disciplines/${id}`,
        getAuthConfig(token)
    );
    if (isApiError(res.data)) throw handleError(res.data);
    return res.data;
}

export async function createDiscipline(
    input: DisciplineInput,
    token: string
): Promise<Discipline> {
    return apiRequest<Discipline>(() =>
        axios.post(`${API_URL}/api/v1/disciplines`, input, getAuthConfig(token))
    );
}

export async function updateDiscipline(
    id: number,
    input: DisciplineInput,
    token: string
): Promise<Discipline> {
    return apiRequest<Discipline>(() =>
        axios.put(
            `${API_URL}/api/v1/disciplines/${id}`,
            input,
            getAuthConfig(token)
        )
    );
}

export async function deleteDiscipline(
    id: number,
    token: string
): Promise<EmptyResponse> {
    return apiRequest<EmptyResponse>(() =>
        axios.delete(
            `${API_URL}/api/v1/disciplines/${id}`,
            getAuthConfig(token)
        )
    );
}
