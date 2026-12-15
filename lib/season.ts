/** First month (1-12) that already belongs to the next year's season. */
const SEASON_ROLLOVER_MONTH = 11;

/**
 * The athletics season a date belongs to. The indoor season opens the year,
 * so from November on the site looks at the coming year.
 */
export function seasonYear(isoDate: string): number {
    const year = Number(isoDate.slice(0, 4));
    const month = Number(isoDate.slice(5, 7));
    return month >= SEASON_ROLLOVER_MONTH ? year + 1 : year;
}

/** Inclusive date bounds of a season's calendar year. */
export function seasonBounds(year: number): { from: string; to: string } {
    return { from: `${year}-01-01`, to: `${year}-12-31` };
}
