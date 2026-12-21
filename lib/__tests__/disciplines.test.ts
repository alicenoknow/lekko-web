import { describe, expect, it } from 'vitest';
import { formatDisciplineName, sortDisciplines } from '../disciplines';

const discipline = (id: number, name: string) => ({ id, name, type: 'run' });

describe('sortDisciplines', () => {
    it('orders distances numerically', () => {
        const sorted = sortDisciplines([
            discipline(1, '100m'),
            discipline(2, '1500m'),
            discipline(3, '400m'),
            discipline(4, '100m ppł'),
        ]);
        expect(sorted.map((d) => d.name)).toEqual([
            '100m',
            '100m ppł',
            '400m',
            '1500m',
        ]);
    });

    it('sorts Polish names alphabetically', () => {
        const sorted = sortDisciplines([
            discipline(1, 'Skok wzwyż'),
            discipline(2, 'Rzut młotem'),
            discipline(3, 'Chód 20 km'),
            discipline(4, 'Pchnięcie kulą'),
        ]);
        expect(sorted.map((d) => d.name)).toEqual([
            'Chód 20 km',
            'Pchnięcie kulą',
            'Rzut młotem',
            'Skok wzwyż',
        ]);
    });

    it('does not mutate the input', () => {
        const input = [discipline(1, '400m'), discipline(2, '100m')];
        sortDisciplines(input);
        expect(input.map((d) => d.name)).toEqual(['400m', '100m']);
    });
});

describe('formatDisciplineName', () => {
    it('upper-cases only the first letter', () => {
        expect(formatDisciplineName('skok o tyczce')).toBe('Skok o tyczce');
        expect(formatDisciplineName('łódź')).toBe('Łódź');
    });

    it('keeps names that already start with a capital or digit', () => {
        expect(formatDisciplineName('Rzut młotem')).toBe('Rzut młotem');
        expect(formatDisciplineName('400m')).toBe('400m');
        expect(formatDisciplineName('')).toBe('');
    });
});
