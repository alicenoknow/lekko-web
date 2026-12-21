'use client';

import { useState } from 'react';
import { AdminSection, FieldRow } from '@/components/admin/AdminSection';
import ActionButton from '@/components/buttons/ActionButton';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import FormField from '@/components/forms/FormField';
import { useDisciplines } from '@/hooks/useDisciplines';
import { Discipline, DisciplineInput } from '@/types/disciplines';
import { txt } from '@/nls/texts';

const t = txt.admin.disciplines;

interface Props {
    initial?: Discipline;
    isSaving: boolean;
    onSubmit: (input: DisciplineInput) => void;
}

export default function DisciplineForm({ initial, isSaving, onSubmit }: Props) {
    const [form, setForm] = useState({
        name: initial?.name ?? '',
        type: initial?.type ?? '',
    });
    const [submitted, setSubmitted] = useState(false);
    const { data } = useDisciplines();
    const types = [...new Set(data?.data.map((d) => d.type))].sort();

    const input: DisciplineInput = {
        name: form.name.trim(),
        type: form.type.trim(),
    };
    const error = !input.name || !input.type ? t.requiredFields : null;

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
                        id='discipline-name'
                        label={t.fieldName}
                        value={form.name}
                        onChange={set('name')}
                        className=''
                        required
                    />
                    <FormField
                        id='discipline-type'
                        label={t.fieldType}
                        value={form.type}
                        onChange={set('type')}
                        hint={t.typeHint}
                        list='discipline-types'
                        className=''
                        required
                    />
                </FieldRow>
                <datalist id='discipline-types'>
                    {types.map((type) => (
                        <option key={type} value={type} />
                    ))}
                </datalist>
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
