import { describe, it, expect } from 'vitest';
import {
    DEFAULT_RANKINGS_STATE,
    parseRankingsState,
    rankingsHref,
} from '../worldRankings';

const events = [
    { id: '100m', name: '100 m' },
    { id: '200m', name: '200 m' },
    { id: 'long-jump', name: 'Skok w dal' },
];

describe('parseRankingsState', () => {
    it('falls back to the defaults without params', () => {
        expect(parseRankingsState({}, events)).toEqual({
            event: '100m',
            sex: 'F',
            list: 'all-time',
        });
    });

    it('reads event, sex and list from the URL', () => {
        expect(
            parseRankingsState(
                { konkurencja: 'long-jump', plec: 'M', lista: 'sezon' },
                events
            )
        ).toEqual({ event: 'long-jump', sex: 'M', list: 'season' });
        expect(parseRankingsState({ plec: 'K' }, events).sex).toBe('F');
    });

    it('ignores case and takes the first of repeated params', () => {
        expect(
            parseRankingsState(
                {
                    plec: ['m', 'K'],
                    lista: 'SEZON',
                    konkurencja: ['200m', 'x'],
                },
                events
            )
        ).toEqual({ event: '200m', sex: 'M', list: 'season' });
    });

    it('falls back on unknown values', () => {
        expect(
            parseRankingsState(
                { konkurencja: 'darts', plec: 'X', lista: 'polska' },
                events
            )
        ).toEqual(DEFAULT_RANKINGS_STATE);
    });

    it('uses the first event when the default one does not exist', () => {
        expect(parseRankingsState({}, [events[2]!]).event).toBe('long-jump');
    });

    it('keeps the requested event when the event list is unknown', () => {
        expect(parseRankingsState({ konkurencja: '800m' }, null).event).toBe(
            '800m'
        );
    });
});

describe('rankingsHref', () => {
    it('is the bare path for the default list', () => {
        expect(rankingsHref(DEFAULT_RANKINGS_STATE)).toBe('/rankingi');
    });

    it('gives every list its own address', () => {
        expect(rankingsHref({ event: '200m', sex: 'M', list: 'season' })).toBe(
            '/rankingi?konkurencja=200m&plec=M&lista=sezon'
        );
        expect(rankingsHref({ event: '100m', sex: 'F', list: 'season' })).toBe(
            '/rankingi?lista=sezon'
        );
    });

    it('round-trips through parseRankingsState', () => {
        for (const event of events)
            for (const sex of ['F', 'M'] as const)
                for (const list of ['all-time', 'season'] as const) {
                    const state = { event: event.id, sex, list };
                    const query = rankingsHref(state).split('?')[1] ?? '';
                    const params = Object.fromEntries(
                        new URLSearchParams(query)
                    );
                    expect(parseRankingsState(params, events)).toEqual(state);
                }
    });
});
