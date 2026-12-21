import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(join(__dirname, '..', 'globals.css'), 'utf8');
const lightTheme = css.slice(
    css.indexOf(':root {'),
    css.indexOf('@variant dark')
);

function token(name: string): string {
    const match = lightTheme.match(
        new RegExp(`--lk-${name}:\\s*(#[0-9a-f]{6})`, 'i')
    );
    if (!match?.[1]) throw new Error(`--lk-${name} not found`);
    return match[1];
}

function luminance(hex: string): number {
    const channel = (i: number) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string): number {
    const la = luminance(a);
    const lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

describe('light theme field border', () => {
    it.each(['surface', 'surface-2', 'ground'])(
        'has at least 3:1 contrast against --lk-%s',
        (background) => {
            expect(
                contrast(token('line-2'), token(background))
            ).toBeGreaterThanOrEqual(3);
        }
    );
});
