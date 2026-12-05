import { PaginationInfo } from './pagination';

export interface Answer {
    id: number;
    question_id: number;
    user_id?: number;
    points?: number;
    points_granted_at?: string | null;
    created_at?: string;
    updated_at?: string;
    content: AnswerContent | null;
}

export interface AthleteAnswer extends Answer {
    content: AthleteAnswerContent | null;
}

export interface AthleteRankingAnswer extends Answer {
    content: AthleteRankingAnswerContent | null;
}

export interface CountryAnswer extends Answer {
    content: CountryAnswerContent | null;
}

export interface CountryRankingAnswer extends Answer {
    content: CountryRankingAnswerContent | null;
}

export interface NumericValueAnswer extends Answer {
    content: { value: number | null } | null;
}

export type AnswersParams = {
    question_ids?: string;
    per_page?: number;
};

export type AnswersPage = {
    data: Answer[];
    pagination_info: PaginationInfo;
};

/** All of the user's answers (every page merged). */
export type AnswersResponse = {
    data: Answer[];
};

export type CreateAnswerResponse = Answer;

export type UpdateAnswerResponse = Answer;

export interface AthleteAnswerContent {
    athlete_id: number | null;
}

export interface AthleteRankingAnswerContent {
    athlete_id_one: number | null;
    athlete_id_two: number | null;
    athlete_id_three: number | null;
}

export interface CountryAnswerContent {
    country: string | null;
}

export interface CountryRankingAnswerContent {
    country_one: string | null;
    country_two: string | null;
    country_three: string | null;
}

export type AnswerContentMap = {
    athlete: AthleteAnswerContent;
    athletes_three: AthleteRankingAnswerContent;
    country: CountryAnswerContent;
    countries_three: CountryRankingAnswerContent;
    numeric_value: { value: number | null };
};

export type AnswerContentByType<T extends keyof AnswerContentMap> =
    AnswerContentMap[T];

export type AnswerContent = AnswerContentMap[keyof AnswerContentMap];
