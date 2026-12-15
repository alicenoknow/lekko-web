'use client';

import { useMemo, useState } from 'react';
import FormField from '@/components/forms/FormField';
import DropdownField from '@/components/forms/DropdownField';
import ActionButton from '@/components/buttons/ActionButton';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import NewsBody from '@/components/news/NewsBody';
import { useCalendarEvents } from '@/hooks/useCalendar';
import { formatDateRange } from '@/lib/dateUtils';
import { makeExcerpt, validateNewsInput } from '@/lib/news';
import {
    DEFAULT_NEWS_CATEGORY,
    NEWS_CATEGORIES,
    NewsCategory,
    NewsInput,
    NewsPost,
} from '@/types/news';
import { newsCategoryLabel } from '@/lib/newsCategories';
import { txt } from '@/nls/texts';

interface Props {
    initial?: NewsPost;
    isSaving: boolean;
    onSubmit: (input: NewsInput) => void;
}

function FieldHint({ children }: { children: React.ReactNode }) {
    return (
        <p className='text-grey -mt-2 mb-4 text-left text-sm md:ml-40'>
            {children}
        </p>
    );
}

export default function NewsForm({ initial, isSaving, onSubmit }: Props) {
    const [form, setForm] = useState({
        title: initial?.title ?? '',
        excerpt: initial?.excerpt ?? '',
        content: initial?.content ?? '',
        image_url: initial?.image_url ?? '',
        author_name: initial?.author_name ?? '',
    });
    const [calendarEventId, setCalendarEventId] = useState<number | null>(
        initial?.calendar_event_id ?? null
    );
    const [category, setCategory] = useState<NewsCategory>(
        initial?.category ?? DEFAULT_NEWS_CATEGORY
    );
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
    const categoryOptions = useMemo(
        () =>
            NEWS_CATEGORIES.map((value) => ({
                value,
                label: newsCategoryLabel(value),
            })),
        []
    );
    const [submitted, setSubmitted] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    const input: NewsInput = {
        title: form.title.trim(),
        content: form.content.trim(),
        excerpt: form.excerpt.trim() || makeExcerpt(form.content),
        image_url: form.image_url.trim() || null,
        author_name: form.author_name.trim() || txt.admin.news.defaultAuthor,
        calendar_event_id: calendarEventId,
        category,
    };
    const error = validateNewsInput(input);

    const set =
        (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm((f) => ({ ...f, [field]: e.target.value }));

    const handleSubmit = () => {
        setSubmitted(true);
        if (!error) onSubmit(input);
    };

    return (
        <form
            noValidate
            className='flex flex-col'
            onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
            }}
        >
            <FormField
                id='news-title'
                label={txt.admin.news.fieldTitle}
                value={form.title}
                onChange={set('title')}
                required
            />
            <div className='mb-4 flex flex-col gap-2 md:flex-row md:items-center md:gap-8'>
                <span className='text-primary-dark shrink-0 text-sm font-bold uppercase md:w-32 md:text-lg'>
                    {txt.admin.news.fieldCategory}
                </span>
                <DropdownField
                    options={categoryOptions}
                    selected={category}
                    onSelect={(value: string | null) =>
                        value && setCategory(value as NewsCategory)
                    }
                />
            </div>
            <FormField
                id='news-excerpt'
                label={txt.admin.news.fieldExcerpt}
                value={form.excerpt}
                onChange={set('excerpt')}
                multiline
                rows={2}
            />
            <FieldHint>{txt.admin.news.excerptHint}</FieldHint>
            <FormField
                id='news-content'
                label={txt.admin.news.fieldContent}
                value={form.content}
                onChange={set('content')}
                multiline
                rows={12}
                required
            />
            <FieldHint>{txt.admin.news.contentHint}</FieldHint>
            <FormField
                id='news-image'
                label={txt.admin.news.fieldImage}
                type='url'
                value={form.image_url}
                onChange={set('image_url')}
                placeholder='https://'
            />
            <FieldHint>{txt.admin.news.imageHint}</FieldHint>
            <FormField
                id='news-author'
                label={txt.admin.news.fieldAuthor}
                value={form.author_name}
                onChange={set('author_name')}
            />
            <FieldHint>{txt.admin.news.authorHint}</FieldHint>
            <div className='mb-4 flex flex-col gap-2 md:flex-row md:items-center md:gap-8'>
                <span className='text-primary-dark shrink-0 text-sm font-bold uppercase md:w-32 md:text-lg'>
                    {txt.admin.news.fieldCalendarEvent}
                </span>
                <DropdownField
                    options={eventOptions}
                    selected={
                        calendarEventId === null
                            ? null
                            : String(calendarEventId)
                    }
                    placeholder={txt.admin.news.noCalendarEvent}
                    onSelect={(value: string | null) =>
                        setCalendarEventId(value ? Number(value) : null)
                    }
                />
            </div>
            <FieldHint>{txt.admin.news.calendarEventHint}</FieldHint>

            <button
                type='button'
                onClick={() => setShowPreview((v) => !v)}
                className='text-accent-dark mb-4 self-start text-sm font-semibold uppercase hover:underline'
            >
                {showPreview
                    ? txt.admin.news.hidePreview
                    : txt.admin.news.preview}
            </button>
            {showPreview && (
                <article className='border-light-gray mb-6 flex flex-col gap-4 rounded-xl border bg-white p-5 text-left'>
                    <h2 className='text-2xl font-bold'>{input.title}</h2>
                    {input.image_url && (
                        <img
                            src={input.image_url}
                            alt=''
                            className='bg-primary-dark max-h-72 w-full rounded-xl object-cover'
                        />
                    )}
                    <p className='text-grey text-sm'>{input.excerpt}</p>
                    <NewsBody content={input.content} />
                </article>
            )}

            {submitted && error && <ErrorMessage errorMessage={error} />}
            <ActionButton
                type='submit'
                label={txt.forms.save}
                loading={isSaving}
                disabled={submitted && !!error}
                className='self-start'
            />
        </form>
    );
}
