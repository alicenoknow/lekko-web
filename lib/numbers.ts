const decimal = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 20 });

export function formatNumber(value: number): string {
    return decimal.format(value);
}

export function formatNumberInput(value: number): string {
    return String(value).replace('.', ',');
}

export function parseDecimal(input: string): number | null {
    const normalized = input.replace(/\s/g, '').replace(',', '.');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(normalized)) return null;
    const value = Number(normalized);
    return Number.isFinite(value) ? value : null;
}
