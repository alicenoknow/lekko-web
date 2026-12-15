import { PaginationInfo } from '@/types/pagination';

export interface User {
    sub: number;
    roles: string[];
    exp: number;
    iat?: number;
    username: string;
}

export interface UserApiResponse {
    id: number;
    email: string;
    username: string;
    roles: string[];
    created_at: string;
    updated_at: string;
}

export interface PaginatedUserResponse {
    data: UserApiResponse[];
    pagination_info: PaginationInfo;
}

export type UserRole = 'admin' | 'user' | 'organizer' | 'editor';

export type CreateUserPayload = {
    email: string;
    username: string;
    /** At least 8 characters. */
    password: string;
    /** Defaults to `['user']`. */
    roles?: UserRole[];
};

/** `PUT /users/{id}`: email and username are required. */
export type UpdateUserPayload = {
    email: string;
    username: string;
    /** Empty or left out keeps the current password. */
    password?: string;
    /** Left out keeps the current roles; given, replaces them. */
    roles?: UserRole[];
};

export interface UserRankingResponse {
    place?: number | null;
    total_places?: number;
    total_points_scored?: number;
    total_points?: number;
    position?: number;
    user_id?: number;
    username?: string;
}
