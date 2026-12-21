import { Discipline } from '@/types/disciplines';

export function formatDisciplineName(name: string): string {
    return name.charAt(0).toLocaleUpperCase('pl') + name.slice(1);
}

export function sortDisciplines(disciplines: Discipline[]): Discipline[] {
    return [...disciplines].sort((a, b) =>
        a.name.localeCompare(b.name, 'pl', { numeric: true })
    );
}
