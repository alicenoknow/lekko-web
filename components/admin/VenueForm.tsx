'use client';

import { useState } from 'react';
import { AdminSection, FieldRow } from '@/components/admin/AdminSection';
import ActionButton from '@/components/buttons/ActionButton';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import FormField from '@/components/forms/FormField';
import PictureSlot from '@/components/ui/PictureSlot';
import { isValidUrl } from '@/lib/url';
import { Venue, VenueInput } from '@/types/venues';
import { txt } from '@/nls/texts';

const t = txt.admin.venues;

interface Props {
    initial?: Venue;
    isSaving: boolean;
    onSubmit: (input: VenueInput) => void;
}

/** Client-side validation; returns a Polish error message or null. */
export function validateVenueInput(input: VenueInput): string | null {
    if (!input.name || !input.city) return t.requiredFields;
    // Mock photos are site-relative paths.
    if (input.photo_url && !isValidUrl(input.photo_url, true))
        return txt.admin.invalidUrl;
    return null;
}

export default function VenueForm({ initial, isSaving, onSubmit }: Props) {
    const [form, setForm] = useState({
        name: initial?.name ?? '',
        city: initial?.city ?? '',
        description: initial?.description ?? '',
        photo_url: initial?.photo_url ?? '',
        photo_author: initial?.photo_author ?? '',
        photo_licence: initial?.photo_licence ?? '',
        lekko_city: initial?.lekko_city ?? '',
    });
    const [submitted, setSubmitted] = useState(false);

    const input: VenueInput = {
        name: form.name.trim(),
        city: form.city.trim(),
        description: form.description.trim(),
        photo_url: form.photo_url.trim() || null,
        photo_author: form.photo_author.trim() || null,
        photo_licence: form.photo_licence.trim() || null,
        lekko_city: form.lekko_city.trim() || null,
    };
    const error = validateVenueInput(input);

    const set =
        (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm((f) => ({ ...f, [field]: e.target.value }));

    return (
        <form
            noValidate
            className='flex flex-col gap-5'
            onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
                if (!error) onSubmit(input);
            }}
        >
            <AdminSection title={t.sectionBasic}>
                <FieldRow>
                    <FormField
                        id='venue-name'
                        label={t.fieldName}
                        value={form.name}
                        onChange={set('name')}
                        className=''
                        required
                    />
                    <FormField
                        id='venue-city'
                        label={t.fieldCity}
                        value={form.city}
                        onChange={set('city')}
                        className=''
                        required
                    />
                </FieldRow>
                <FormField
                    id='venue-description'
                    label={t.fieldDescription}
                    value={form.description}
                    onChange={set('description')}
                    hint={t.descriptionHint}
                    className=''
                    multiline
                    rows={8}
                />
            </AdminSection>
            <AdminSection title={t.sectionPhoto}>
                <FormField
                    id='venue-photo'
                    label={t.fieldPhoto}
                    value={form.photo_url}
                    onChange={set('photo_url')}
                    placeholder='https://'
                    className=''
                />
                <FieldRow>
                    <FormField
                        id='venue-photo-author'
                        label={t.fieldPhotoAuthor}
                        value={form.photo_author}
                        onChange={set('photo_author')}
                        className=''
                    />
                    <FormField
                        id='venue-photo-licence'
                        label={t.fieldPhotoLicence}
                        value={form.photo_licence}
                        onChange={set('photo_licence')}
                        className=''
                    />
                </FieldRow>
                {input.photo_url && isValidUrl(input.photo_url, true) && (
                    <PictureSlot
                        src={input.photo_url}
                        alt=''
                        className='max-w-[360px]'
                    />
                )}
            </AdminSection>
            <AdminSection title={t.sectionStats}>
                <FormField
                    id='venue-lekko-city'
                    label={t.fieldLekkoCity}
                    value={form.lekko_city}
                    onChange={set('lekko_city')}
                    hint={t.lekkoCityHint}
                    className=''
                />
            </AdminSection>
            <div>
                {submitted && error && <ErrorMessage errorMessage={error} />}
                <ActionButton
                    type='submit'
                    label={txt.admin.save}
                    loading={isSaving}
                />
            </div>
        </form>
    );
}
