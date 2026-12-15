export function isActivePath(pathname: string | null, link: string): boolean {
    if (!pathname) return false;
    return pathname === link || pathname.startsWith(`${link}/`);
}
