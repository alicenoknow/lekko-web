export const RANKING = ['🥇', '🥈', '🥉'];

export const getAthleteRankingKey = (
    index: number
): 'athlete_id_one' | 'athlete_id_two' | 'athlete_id_three' => {
    const keys = [
        'athlete_id_one',
        'athlete_id_two',
        'athlete_id_three',
    ] as const;
    return keys[index]!;
};

/** Page size we request from `/ranking`, needed to number places across pages. */
export const RANKING_PAGE_SIZE = 20;

/**
 * Places for one ranking page (sorted by points, descending). The backend
 * returns no positions, so number them from the page offset; tied users share
 * a place ("1, 2, 2, 4"), matching how `/users/me/ranking` computes yours.
 */
export function rankingPlaces(
    points: readonly number[],
    page: number,
    pageSize = RANKING_PAGE_SIZE
): number[] {
    const offset = (Math.max(page, 1) - 1) * pageSize;
    const places: number[] = [];
    points.forEach((p, i) => {
        places.push(
            i > 0 && p === points[i - 1] ? places[i - 1]! : offset + i + 1
        );
    });
    return places;
}
