const decimal = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 20 });

export function formatNumber(value: number): string {
    return decimal.format(value);
}
