import { describe, it, expect } from 'vitest';
import { hasOwnLead, makeExcerpt, slugify, validateNewsInput } from '../news';
import { txt } from '@/nls/texts';

describe('slugify', () => {
    it('transliterates Polish characters and dashes words', () => {
        expect(slugify('Żółć gęślą jaźń – Łódź 2027!')).toBe(
            'zolc-gesla-jazn-lodz-2027'
        );
    });

    it('returns empty string when nothing is left', () => {
        expect(slugify('!!!')).toBe('');
    });
});

describe('makeExcerpt', () => {
    it('uses the first paragraph', () => {
        expect(makeExcerpt('Pierwszy akapit.\n\nDrugi.')).toBe(
            'Pierwszy akapit.'
        );
    });

    it('cuts long text on a word boundary', () => {
        const excerpt = makeExcerpt('słowo '.repeat(60));
        expect(excerpt.length).toBeLessThanOrEqual(161);
        expect(excerpt.endsWith('słowo…')).toBe(true);
    });
});

describe('hasOwnLead', () => {
    const content =
        'Ewa Swoboda wygrała bieg na 60 m.\n\nW finale pobiła rekord Polski.';

    it('hides an excerpt derived from the first paragraph', () => {
        expect(hasOwnLead(makeExcerpt(content), content)).toBe(false);
    });

    it('keeps an excerpt written by the editor', () => {
        expect(hasOwnLead('Złoto dla Polski w Toruniu.', content)).toBe(true);
    });

    it('is false without an excerpt', () => {
        expect(hasOwnLead('', content)).toBe(false);
    });
});

describe('validateNewsInput', () => {
    const valid = {
        title: 'Tytuł',
        excerpt: '',
        content: 'Treść',
        image_url: null,
        author_name: 'Redakcja',
        category: 'inne' as const,
        calendar_event_id: null,
    };

    it('accepts valid input, including relative image paths', () => {
        expect(validateNewsInput(valid)).toBeNull();
        expect(
            validateNewsInput({ ...valid, image_url: '/track.svg' })
        ).toBeNull();
    });

    it('requires title and content', () => {
        expect(validateNewsInput({ ...valid, content: ' ' })).toBe(
            txt.admin.news.requiredFields
        );
    });

    it('rejects non-http image URLs', () => {
        expect(
            validateNewsInput({ ...valid, image_url: 'javascript:alert(1)' })
        ).toBe(txt.admin.invalidUrl);
    });
});
