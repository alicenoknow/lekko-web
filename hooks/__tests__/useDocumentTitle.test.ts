import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDocumentTitle } from '../useDocumentTitle';

describe('useDocumentTitle', () => {
    beforeEach(() => {
        document.title = 'Wydarzenie typera | Lekkoatletawka';
    });

    it('keeps the static title until the name is known', () => {
        const { rerender } = renderHook(
            ({ title }: { title?: string }) => useDocumentTitle(title),
            { initialProps: {} }
        );
        expect(document.title).toBe('Wydarzenie typera | Lekkoatletawka');

        rerender({ title: 'Mistrzostwa Europy Rzym 2026' });
        expect(document.title).toBe(
            'Mistrzostwa Europy Rzym 2026 | Lekkoatletawka'
        );
    });
});
