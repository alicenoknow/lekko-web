'use client';

import { useMemo, useState } from 'react';
import {
    AdminSection,
    FieldRow,
    SelectField,
} from '@/components/admin/AdminSection';
import ActionButton from '@/components/buttons/ActionButton';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import FormField from '@/components/forms/FormField';
import NewsBody from '@/components/news/NewsBody';
import { Button } from '@/components/ui/Button';
import PictureSlot from '@/components/ui/PictureSlot';
import { useCalendarEvents } from '@/hooks/useCalendar';
import { formatDateRange } from '@/lib/dateUtils';
import { makeExcerpt, validateNewsInput } from '@/lib/news';
import { newsCategoryLabel } from '@/lib/newsCategories';
import {
    DEFAULT_NEWS_CATEGORY,
    NEWS_CATEGORIES,
    NewsCategory,
    NewsInput,
    NewsPost,
} from '@/types/news';
import { txt } from '@/nls/texts';

const t = txt.admin.news;

interface Props {
    initial?: NewsPost;
    isSaving: boolean;
    onSubmit: (input: NewsInput) => void;
}

export default function NewsForm({ initial, isSaving, onSubmit }: Props) {
    const [form, setForm] = useState({
        title: initial?.title ?? '',
        excerpt: initial?.excerpt ?? '',
        content: initial?.content ?? '',
        image_url: initial?.image_url ?? '',
        author_name: initial?.author_name ?? '',
        category: initial?.category ?? DEFAULT_NEWS_CATEGORY,
        calendar_event_id:
            initial?.calendar_event_id != null
                ? String(initial.calendar_event_id)
                : '',
    });
    const { data: calendar } = useCalendarEvents();
    const eventOptions = useMemo(
        () =>
            [...(calendar?.data ?? [])]
                .sort((a, b) => b.start_date.localeCompare(a.start_date))
                .map((event) => ({
                    value: String(event.id),
                    label: `${event.name} (${formatDateRange(event.start_date, event.end_date)})`,
                })),
        [calendar]
    );
    const [submitted, setSubmitted] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    const input: NewsInput = {
        title: form.title.trim(),
        content: form.content.trim(),
        excerpt: form.excerpt.trim() || makeExcerpt(form.content),
        image_url: form.image_url.trim() || null,
        author_name: form.author_name.trim() || t.defaultAuthor,
        calendar_event_id: form.calendar_event_id
            ? Number(form.calendar_event_id)
            : null,
        category: form.category as NewsCategory,
    };
    const error = validateNewsInput(input);

    const set =
        (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm((f) => ({ ...f, [field]: e.target.value }));
    const pick = (field: keyof typeof form) => (value: string) =>
        setForm((f) => ({ ...f, [field]: value }));

    return (
        <form
            noValidate
            className='flex flex-wrap items-start gap-6'
            onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
                if (!error) onSubmit(input);
            }}
        >
            <div className='flex min-w-0 flex-[999_1_560px] flex-col gap-5'>
                <AdminSection title={t.sectionContent}>
                    <FormField
                        id='news-title'
                        label={t.fieldTitle}
                        value={form.title}
                        onChange={set('title')}
                        placeholder={t.titlePlaceholder}
                        className=''
                        required
                    />
                    <FormField
                        id='news-excerpt'
                        label={t.fieldExcerpt}
                        value={form.excerpt}
                        onChange={set('excerpt')}
                        placeholder={t.excerptPlaceholder}
                        hint={t.excerptHint}
                        className=''
                        multiline
                        rows={2}
                    />
                    <FormField
                        id='news-content'
                        label={t.fieldContent}
                        value={form.content}
                        onChange={set('content')}
                        placeholder={t.contentPlaceholder}
                        hint={t.contentHint}
                        className=''
                        multiline
                        rows={14}
                        required
                    />
                </AdminSection>

                {showPreview && (
                    <AdminSection title={t.sectionPreview}>
                        <article className='flex flex-col gap-4'>
                            <h3 className='text-2xl'>{input.title}</h3>
                            {input.image_url && (
                                <PictureSlot src={input.image_url} alt='' />
                            )}
                            <p className='text-muted'>{input.excerpt}</p>
                            <NewsBody content={input.content} />
                        </article>
                    </AdminSection>
                )}
            </div>

            <div className='flex min-w-0 flex-[1_1_300px] flex-col gap-5'>
                <AdminSection title={t.sectionPublication}>
                    <FieldRow>
                        <SelectField
                            id='news-category'
                            label={t.fieldCategory}
                            value={form.category}
                            onChange={pick('category')}
                            options={NEWS_CATEGORIES.map((value) => ({
                                value,
                                label: newsCategoryLabel(value),
                            }))}
                        />
                    </FieldRow>
                    <FormField
                        id='news-author'
                        label={t.fieldAuthor}
                        value={form.author_name}
                        onChange={set('author_name')}
                        hint={t.authorHint}
                        className=''
                    />
                    <SelectField
                        id='news-event'
                        label={t.fieldCalendarEvent}
                        value={form.calendar_event_id}
                        onChange={pick('calendar_event_id')}
                        options={eventOptions}
                        emptyLabel={t.noCalendarEvent}
                        hint={t.calendarEventHint}
                    />
                </AdminSection>
                <AdminSection title={t.sectionCover}>
                    <FormField
                        id='news-image'
                        label={t.fieldImage}
                        type='url'
                        value={form.image_url}
                        onChange={set('image_url')}
                        placeholder='https://'
                        hint={t.imageHint}
                        className=''
                    />
                </AdminSection>
                <div>
                    {submitted && error && (
                        <ErrorMessage errorMessage={error} />
                    )}
                    <div className='flex flex-wrap gap-2'>
                        <ActionButton
                            type='submit'
                            label={txt.admin.save}
                            loading={isSaving}
                        />
                        <Button
                            variant='outline'
                            aria-expanded={showPreview}
                            onClick={() => setShowPreview((v) => !v)}
                        >
                            {showPreview ? t.hidePreview : t.preview}
                        </Button>
                    </div>
                </div>
            </div>
        </form>
    );
}
