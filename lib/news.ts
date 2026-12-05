import { NewsInput } from '@/types/news';
import { txt } from '@/nls/texts';
import { isValidUrl } from '@/lib/url';

const EXCERPT_LENGTH = 160;

const DIACRITICS: Record<string, string> = {
    ą: 'a',
    ć: 'c',
    ę: 'e',
    ł: 'l',
    ń: 'n',
    ó: 'o',
    ś: 's',
    ź: 'z',
    ż: 'z',
};

export function slugify(title: string): string {
    return title
        .toLowerCase()
        .replace(/[ąćęłńóśźż]/g, (c) => DIACRITICS[c] ?? c)
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/** First paragraph of the content, cut to a sensible card length. */
export function makeExcerpt(content: string): string {
    const first = content.trim().split(/\n{2,}/)[0]?.replace(/\s+/g, ' ') ?? '';
    if (first.length <= EXCERPT_LENGTH) return first;
    const cut = first.slice(0, EXCERPT_LENGTH);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** Client-side validation; returns a Polish error message or null. */
export function validateNewsInput(input: NewsInput): string | null {
    if (!input.title.trim() || !input.content.trim())
        return txt.admin.news.requiredFields;
    if (!slugify(input.title)) return txt.admin.news.invalidTitle;
    if (input.image_url && !isValidUrl(input.image_url, true))
        return txt.admin.invalidUrl;
    return null;
}
