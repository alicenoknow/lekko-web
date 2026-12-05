import { describe, it, expect } from 'vitest';
import { getAthleteRankingKey, rankingPlaces } from '../ranking';

describe('getAthleteRankingKey', () => {
    it('returns athlete_id_one for index 0', () => {
        expect(getAthleteRankingKey(0)).toBe('athlete_id_one');
    });

    it('returns athlete_id_two for index 1', () => {
        expect(getAthleteRankingKey(1)).toBe('athlete_id_two');
    });

    it('returns athlete_id_three for index 2', () => {
        expect(getAthleteRankingKey(2)).toBe('athlete_id_three');
    });
});

describe('rankingPlaces', () => {
    it('numbers places from the page offset', () => {
        expect(rankingPlaces([9, 7, 5], 1)).toEqual([1, 2, 3]);
        expect(rankingPlaces([4, 3], 2)).toEqual([21, 22]);
    });

    it('gives tied users the same place', () => {
        expect(rankingPlaces([10, 8, 8, 5, 5, 5, 1], 1)).toEqual([
            1, 2, 2, 4, 4, 4, 7,
        ]);
    });
});
