import { PaginationInfo } from '@/types/pagination';

/** `/ranking` rows carry only these fields (no position or user id). */
export interface UserRank {
    username: string;
    total_points: number;
}

export interface Ranking {
    data: UserRank[];
    pagination_info: PaginationInfo;
}

export interface NormalizedUserRanking {
    place: number | null;
    totalPoints: number | null;
}
