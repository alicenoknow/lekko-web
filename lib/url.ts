/** Accepts http(s) URLs, and root-relative paths when `allowRelative` is set. */
export function isValidUrl(value: string, allowRelative = false): boolean {
    if (allowRelative && /^\/(?!\/)\S*$/.test(value)) return true;
    try {
        const url = new URL(value);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}
