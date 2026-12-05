'use client';

import { useState } from 'react';
import FormField from '@/components/forms/FormField';
import ActionButton from '@/components/buttons/ActionButton';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import NewsBody from '@/components/news/NewsBody';
import { makeExcerpt, validateNewsInput } from '@/lib/news';
import { NewsInput, NewsPost } from '@/types/news';
import { txt } from '@/nls/texts';

interface Props {
    initial?: NewsPost;
    isSaving: boolean;
    onSubmit: (input: NewsInput) => void;
}

function FieldHint({ children }: { children: React.ReactNode }) {
    return (
        <p className='-mt-2 mb-4 text-left text-sm text-grey md:ml-40'>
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
    });
    const [submitted, setSubmitted] = useState(false);
    const [showPreview, setShowPreview] = useState(false);

    const input: NewsInput = {
        title: form.title.trim(),
        content: form.content.trim(),
        excerpt: form.excerpt.trim() || makeExcerpt(form.content),
        image_url: form.image_url.trim() || null,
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

            <button
                type='button'
                onClick={() => setShowPreview((v) => !v)}
                className='mb-4 self-start text-sm font-semibold text-accent-dark uppercase hover:underline'
            >
                {showPreview
                    ? txt.admin.news.hidePreview
                    : txt.admin.news.preview}
            </button>
            {showPreview && (
                <article className='mb-6 flex flex-col gap-4 rounded-xl border border-light-gray bg-white p-5 text-left'>
                    <h2 className='text-2xl font-bold'>{input.title}</h2>
                    {input.image_url && (
                        <img
                            src={input.image_url}
                            alt=''
                            className='max-h-72 w-full rounded-xl bg-primary-dark object-cover'
                        />
                    )}
                    <p className='text-sm text-grey'>{input.excerpt}</p>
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
