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
import { parseSlugList, validateCalendarInput } from '@/lib/calendar';
import { COUNTRIES } from '@/lib/countries';
import { tierLabel } from '@/components/calendar/tierStyles';
import {
    CALENDAR_CATEGORIES,
    CALENDAR_ENVIRONMENTS,
    CALENDAR_TIERS,
    CalendarCategory,
    CalendarEnvironment,
    CalendarEvent,
    CalendarEventInput,
} from '@/types/calendar';
import { txt } from '@/nls/texts';

const t = txt.admin.calendar;

interface Props {
    initial?: CalendarEvent;
    isSaving: boolean;
    onSubmit: (input: CalendarEventInput) => void;
}

export default function CalendarEventForm({
    initial,
    isSaving,
    onSubmit,
}: Props) {
    const [form, setForm] = useState({
        name: initial?.name ?? '',
        start_date: initial?.start_date ?? '',
        end_date: initial?.end_date ?? '',
        location: initial?.location ?? '',
        details_url: initial?.details_url ?? '',
        results_url: initial?.results_url ?? '',
        lekko_competition_slugs:
            initial?.lekko_competition_slugs.join(', ') ?? '',
        medal_note: initial?.medal_note ?? '',
        country: initial?.country ?? '',
        category: initial?.category ?? ('meeting' as CalendarCategory),
        environment: initial?.environment ?? '',
        tier: initial?.tier ?? '',
    });
    const [submitted, setSubmitted] = useState(false);

    // The backend accepts any tier id; keep one without a label selectable.
    const tierOptions = useMemo(() => {
        const tiers: string[] = [...CALENDAR_TIERS];
        if (initial?.tier && !tiers.includes(initial.tier))
            tiers.push(initial.tier);
        return tiers.map((value) => ({ value, label: tierLabel(value) }));
    }, [initial?.tier]);

    const countryOptions = useMemo(
        () =>
            Object.entries(COUNTRIES)
                .map(([value, label]) => ({ value, label: String(label) }))
                .sort((a, b) => a.label.localeCompare(b.label, 'pl')),
        []
    );

    const input: CalendarEventInput = {
        name: form.name.trim(),
        start_date: form.start_date,
        end_date: form.end_date || null,
        location: form.location.trim(),
        country: form.country || null,
        category: form.category,
        details_url: form.details_url.trim() || null,
        results_url: form.results_url.trim() || null,
        environment: (form.environment || null) as CalendarEnvironment | null,
        tier: form.tier || null,
        lekko_competition_slugs: parseSlugList(form.lekko_competition_slugs),
        medal_note: form.medal_note.trim() || null,
    };
    const error = validateCalendarInput(input);

    const set =
        (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm((f) => ({ ...f, [field]: e.target.value }));
    const pick = (field: keyof typeof form) => (value: string) =>
        setForm((f) => ({ ...f, [field]: value }));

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
                <FormField
                    id='calendar-name'
                    label={t.fieldName}
                    value={form.name}
                    onChange={set('name')}
                    className=''
                    required
                />
                <FieldRow>
                    <FormField
                        id='calendar-start'
                        label={t.fieldStartDate}
                        type='date'
                        value={form.start_date}
                        onChange={set('start_date')}
                        className=''
                        required
                    />
                    <FormField
                        id='calendar-end'
                        label={t.fieldEndDate}
                        type='date'
                        value={form.end_date}
                        onChange={set('end_date')}
                        hint={t.optional}
                        className=''
                    />
                </FieldRow>
                <FieldRow>
                    <FormField
                        id='calendar-location'
                        label={t.fieldLocation}
                        value={form.location}
                        onChange={set('location')}
                        className=''
                        required
                    />
                    <SelectField
                        id='calendar-country'
                        label={t.fieldCountry}
                        value={form.country}
                        onChange={pick('country')}
                        options={countryOptions}
                        emptyLabel={t.noCountry}
                    />
                </FieldRow>
            </AdminSection>

            <AdminSection title={t.sectionClass}>
                <FieldRow>
                    <SelectField
                        id='calendar-category'
                        label={t.fieldCategory}
                        value={form.category}
                        onChange={pick('category')}
                        options={CALENDAR_CATEGORIES.map((value) => ({
                            value,
                            label: txt.calendar.categories[value],
                        }))}
                    />
                    <SelectField
                        id='calendar-tier'
                        label={t.fieldTier}
                        value={form.tier}
                        onChange={pick('tier')}
                        options={tierOptions}
                        emptyLabel={t.noTier}
                    />
                    <SelectField
                        id='calendar-environment'
                        label={t.fieldEnvironment}
                        value={form.environment}
                        onChange={pick('environment')}
                        options={CALENDAR_ENVIRONMENTS.map((value) => ({
                            value,
                            label: txt.calendar.environments[value],
                        }))}
                        emptyLabel={t.noEnvironment}
                    />
                </FieldRow>
            </AdminSection>

            <AdminSection title={t.sectionLinks}>
                <FieldRow>
                    <FormField
                        id='calendar-details-url'
                        label={t.fieldDetailsUrl}
                        type='url'
                        value={form.details_url}
                        onChange={set('details_url')}
                        placeholder='https://'
                        className=''
                    />
                    <FormField
                        id='calendar-results-url'
                        label={t.fieldResultsUrl}
                        type='url'
                        value={form.results_url}
                        onChange={set('results_url')}
                        placeholder='https://'
                        className=''
                    />
                </FieldRow>
                <FormField
                    id='calendar-lekko-slugs'
                    label={t.fieldCompetitionSlugs}
                    value={form.lekko_competition_slugs}
                    onChange={set('lekko_competition_slugs')}
                    hint={t.competitionSlugsHint}
                    className=''
                />
                <FormField
                    id='calendar-medal-note'
                    label={t.fieldMedalNote}
                    value={form.medal_note}
                    onChange={set('medal_note')}
                    hint={t.medalNoteHint}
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
