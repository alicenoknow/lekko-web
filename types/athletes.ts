import { PaginationInfo } from '@/types/pagination';

export type Athlete = {
    id: number;
    first_name: string | null;
    last_name: string | null;
    gender: string;
    country: string | null;
    disciplines: string[];
};

export interface Athletes {
    data: Athlete[];
    pagination_info: PaginationInfo;
}

export type AthletesParams = {
    search: string;
    page_no?: number;
    discipline_ids?: string;
    country?: string;
    gender?: string;
    order_by?: string;
    order_dir?: string;
};

export type AthleteImportRow = {
    wa_id: string;
    first_name?: string;
    last_name?: string;
    country: string;
    gender: string;
    disciplines?: string[];
};

export type AthleteImportPayload =
    AthleteImportRow[] | { athletes: AthleteImportRow[] };

export type AthleteImportError = {
    index: number;
    wa_id: string;
    error: string;
};

export type AthleteImportResult = {
    created: number;
    updated: number;
    skipped: number;
    errors: AthleteImportError[];
};
