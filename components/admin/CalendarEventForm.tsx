'use client';

import { useMemo, useState } from 'react';
import FormField from '@/components/forms/FormField';
import DropdownField from '@/components/forms/DropdownField';
import CountryDropdown from '@/components/forms/CountryDropdown';
import ActionButton from '@/components/buttons/ActionButton';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import { parseSlugList, validateCalendarInput } from '@/lib/calendar';
import {
    CALENDAR_CATEGORIES,
    CALENDAR_ENVIRONMENTS,
    CalendarCategory,
    CalendarEnvironment,
    CalendarEvent,
    CalendarEventInput,
    CALENDAR_TIERS,
    CalendarTier,
} from '@/types/calendar';
import { txt } from '@/nls/texts';

interface Props {
    initial?: CalendarEvent;
    isSaving: boolean;
    onSubmit: (input: CalendarEventInput) => void;
}

const labelClass =
    'shrink-0 text-sm font-bold text-primary-dark uppercase md:w-32 md:text-lg';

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
    });
    const [environment, setEnvironment] = useState<CalendarEnvironment | null>(
        initial?.environment ?? null
    );
    const [tier, setTier] = useState<CalendarTier | null>(
        initial?.tier ?? null
    );
    const [country, setCountry] = useState<string | null>(
        initial?.country ?? null
    );
    const [category, setCategory] = useState<CalendarCategory>(
        initial?.category ?? 'meeting'
    );
    const [submitted, setSubmitted] = useState(false);

    const categoryOptions = useMemo(
        () =>
            CALENDAR_CATEGORIES.map((value) => ({
                value,
                label: txt.calendar.categories[value],
            })),
        []
    );
    const tierOptions = useMemo(
        () =>
            CALENDAR_TIERS.map((value) => ({
                value,
                label: txt.calendar.tiers[value],
            })),
        []
    );
    const environmentOptions = useMemo(
        () =>
            CALENDAR_ENVIRONMENTS.map((value) => ({
                value,
                label: txt.calendar.environments[value],
            })),
        []
    );

    const input: CalendarEventInput = {
        name: form.name.trim(),
        start_date: form.start_date,
        end_date: form.end_date || null,
        location: form.location.trim(),
        country,
        category,
        details_url: form.details_url.trim() || null,
        results_url: form.results_url.trim() || null,
        environment,
        tier,
        lekko_competition_slugs: parseSlugList(form.lekko_competition_slugs),
        medal_note: form.medal_note.trim() || null,
    };
    const error = validateCalendarInput(input);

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
                id='calendar-name'
                label={txt.admin.calendar.fieldName}
                value={form.name}
                onChange={set('name')}
                required
            />
            <FormField
                id='calendar-start'
                label={txt.admin.calendar.fieldStartDate}
                type='date'
                value={form.start_date}
                onChange={set('start_date')}
                required
            />
            <FormField
                id='calendar-end'
                label={txt.admin.calendar.fieldEndDate}
                type='date'
                value={form.end_date}
                onChange={set('end_date')}
            />
            <FormField
                id='calendar-location'
                label={txt.admin.calendar.fieldLocation}
                value={form.location}
                onChange={set('location')}
                required
            />
            <div className='mb-4 flex flex-col gap-2 md:flex-row md:items-center md:gap-8'>
                <span className={labelClass}>
                    {txt.admin.calendar.fieldCountry}
                </span>
                <div className='flex w-full items-center gap-2'>
                    <div className='flex-1 [&>div>div]:mb-0'>
                        <CountryDropdown
                            selected={country}
                            onSelect={setCountry}
                        />
                    </div>
                    {country && (
                        <button
                            type='button'
                            onClick={() => setCountry(null)}
                            className='text-accent-dark text-sm font-semibold uppercase hover:underline'
                        >
                            {txt.admin.calendar.noCountry}
                        </button>
                    )}
                </div>
            </div>
            <div className='mb-4 flex flex-col gap-2 md:flex-row md:items-center md:gap-8'>
                <span className={labelClass}>
                    {txt.admin.calendar.fieldCategory}
                </span>
                <DropdownField
                    options={categoryOptions}
                    selected={category}
                    onSelect={(value: string | null) =>
                        value && setCategory(value as CalendarCategory)
                    }
                />
            </div>
            <div className='mb-4 flex flex-col gap-2 md:flex-row md:items-center md:gap-8'>
                <span className={labelClass}>
                    {txt.admin.calendar.fieldEnvironment}
                </span>
                <DropdownField
                    options={environmentOptions}
                    selected={environment}
                    placeholder={txt.admin.calendar.noEnvironment}
                    onSelect={(value: string | null) =>
                        setEnvironment(value as CalendarEnvironment | null)
                    }
                />
            </div>
            <div className='mb-4 flex flex-col gap-2 md:flex-row md:items-center md:gap-8'>
                <span className={labelClass}>
                    {txt.admin.calendar.fieldTier}
                </span>
                <DropdownField
                    options={tierOptions}
                    selected={tier}
                    placeholder={txt.admin.calendar.noTier}
                    onSelect={(value: string | null) =>
                        setTier(value as CalendarTier | null)
                    }
                />
            </div>
            <FormField
                id='calendar-details-url'
                label={txt.admin.calendar.fieldDetailsUrl}
                type='url'
                value={form.details_url}
                onChange={set('details_url')}
                placeholder='https://'
            />
            <FormField
                id='calendar-results-url'
                label={txt.admin.calendar.fieldResultsUrl}
                type='url'
                value={form.results_url}
                onChange={set('results_url')}
                placeholder='https://'
            />
            <FormField
                id='calendar-lekko-slugs'
                label={txt.admin.calendar.fieldCompetitionSlugs}
                value={form.lekko_competition_slugs}
                onChange={set('lekko_competition_slugs')}
                placeholder={txt.admin.calendar.competitionSlugsHint}
            />
            <FormField
                id='calendar-medal-note'
                label={txt.admin.calendar.fieldMedalNote}
                value={form.medal_note}
                onChange={set('medal_note')}
                placeholder={txt.admin.calendar.medalNoteHint}
            />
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
