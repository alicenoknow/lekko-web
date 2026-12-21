import { PaginationInfo } from '@/types/pagination';

export interface Discipline {
    id: number;
    name: string;
    type: string;
}

export type DisciplineInput = Omit<Discipline, 'id'>;

export interface Disciplines {
    data: Discipline[];
    pagination_info?: PaginationInfo;
}
