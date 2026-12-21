import { NewsInput, NewsListItem } from '@/types/news';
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

function foldNewsText(text: string): string {
    return text
        .toLowerCase()
        .replace(/[ąćęłńóśźż]/g, (c) => DIACRITICS[c] ?? c)
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '');
}

export function slugify(title: string): string {
    return foldNewsText(title)
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/** Match every search term against the public title and excerpt. */
export function filterNewsByQuery(
    posts: readonly NewsListItem[],
    query: string
): NewsListItem[] {
    const terms = foldNewsText(query).split(/\s+/).filter(Boolean);
    return posts.filter(({ title, excerpt }) => {
        const text = foldNewsText(`${title} ${excerpt}`);
        return terms.every((term) => text.includes(term));
    });
}

/** First paragraph of the content, cut to a sensible card length. */
export function makeExcerpt(content: string): string {
    const first =
        content
            .trim()
            .split(/\n{2,}/)[0]
            ?.replace(/\s+/g, ' ') ?? '';
    if (first.length <= EXCERPT_LENGTH) return first;
    const cut = first.slice(0, EXCERPT_LENGTH);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** False when the excerpt is empty or was generated from the content. */
export function hasOwnLead(excerpt: string, content: string): boolean {
    return !!excerpt && excerpt !== makeExcerpt(content);
}

/** Client-side validation; returns a Polish error message or null. */
export function validateNewsInput(input: NewsInput): string | null {
    if (!input.title.trim() || !input.content.trim())
        return txt.admin.news.requiredFields;
    if (input.image_url && !isValidUrl(input.image_url, true))
        return txt.admin.invalidUrl;
    return null;
}
