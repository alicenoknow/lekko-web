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

/** Only same-site, root-relative paths are allowed as post-login targets. */
export function safeNextPath(next: string | null | undefined): string | null {
    if (!next || !/^\/(?![/\\])/.test(next)) return null;
    if (next.startsWith('/user/')) return null;
    return next;
}

export function loginUrl(next?: string): string {
    const safe = safeNextPath(next);
    return safe
        ? `/user/login?next=${encodeURIComponent(safe)}`
        : '/user/login';
}
