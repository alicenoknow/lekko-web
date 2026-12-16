import type { PaginationInfo } from '@/types/pagination';

export type ToplistSex = 'M' | 'F';
export type ToplistKind = 'all-time' | 'season';

export interface WorldToplistEvent {
    id: string;
    name: string;
    environment?: 'INDOOR' | 'OUTDOOR';
    category?: string;
}

export interface RankingRow {
    place: number;
    mark: string;
    wind: string | null;
    name: string;
    country: string;
    venue: string | null;
    date: string | null;
}

export interface WorldToplist {
    event: WorldToplistEvent;
    sex: ToplistSex;
    list: ToplistKind;
    season: number | null;
    sourceUrl: string;
    fetchedAt: string;
    rows: RankingRow[];
}

export interface PolishRanking {
    rows: RankingRow[];
    pagination: PaginationInfo;
}

export interface WorldToplistQuery {
    event: string;
    sex: ToplistSex;
    list: ToplistKind;
    season?: number;
}

export interface VenueMapSeason {
    season: number;
    meetings: number;
    results: number;
    top10_level_results: number;
}

export interface VenueMapCity {
    city: string;
    lon: number;
    lat: number;
    sprint_effect_pct: number | null;
    seasons: VenueMapSeason[];
}

export interface VenueMap {
    seasons: number[];
    attribution: string;
    venues: VenueMapCity[];
}
