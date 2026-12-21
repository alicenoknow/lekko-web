'use client';

import { useState } from 'react';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import { AdminSection } from '@/components/admin/AdminSection';
import { RoleOnly } from '@/components/auth/RoleOnly';
import ActionButton from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/EmptyState';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import FormField, { FIELD_LABEL_CLASS } from '@/components/forms/FormField';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import { useMutationWithError } from '@/hooks/useMutationWithError';
import { ADMIN_ROLES } from '@/lib/admin';
import {
    athleteImportErrorMessage,
    importAthletes,
    parseAthleteImport,
} from '@/lib/api/athletes';
import { AthleteImportPayload } from '@/types/athletes';
import { txt } from '@/nls/texts';

const t = txt.admin.athletes;

function AthleteImport() {
    const { token } = useAuthenticatedUser();
    const [text, setText] = useState('');
    const [error, setError] = useState<string | null>(null);
    const importMutation = useMutationWithError({
        mutationFn: (payload: AthleteImportPayload) =>
            importAthletes(payload, token),
        errorMessage: t.importError,
        errorLogMessage: 'Import athletes error',
    });
    const result = importMutation.data;

    return (
        <>
            <form
                noValidate
                className='flex flex-col gap-5'
                onSubmit={(e) => {
                    e.preventDefault();
                    const payload = parseAthleteImport(text);
                    if (typeof payload === 'string') {
                        setError(payload);
                        return;
                    }
                    setError(null);
                    importMutation.mutate(payload);
                }}
            >
                <AdminSection title={t.sectionData}>
                    <div className='flex flex-col gap-1.5 text-left'>
                        <label
                            htmlFor='athlete-import-file'
                            className={FIELD_LABEL_CLASS}
                        >
                            {t.fieldFile}
                        </label>
                        <input
                            id='athlete-import-file'
                            type='file'
                            accept='.json,application/json'
                            className='min-h-11 file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-lg file:border file:border-line-2 file:bg-surface-2 file:px-3.5 file:font-bold file:text-fg'
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void file.text().then(setText);
                            }}
                        />
                    </div>
                    <FormField
                        id='athlete-import-json'
                        label={t.fieldJson}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        hint={t.jsonHint}
                        className=''
                        multiline
                        rows={12}
                    />
                </AdminSection>
                <div>
                    {error && <ErrorMessage errorMessage={error} />}
                    <ActionButton
                        type='submit'
                        label={t.submit}
                        loading={importMutation.isPending}
                        disabled={!text.trim()}
                    />
                </div>
            </form>
            {result && (
                <AdminSection title={t.resultTitle}>
                    <dl className='flex flex-wrap gap-6 text-left'>
                        {(
                            [
                                [t.created, result.created],
                                [t.updated, result.updated],
                                [t.skipped, result.skipped],
                            ] as const
                        ).map(([label, count]) => (
                            <div key={label}>
                                <dt className={FIELD_LABEL_CLASS}>{label}</dt>
                                <dd className='text-2xl font-bold tabular-nums'>
                                    {count}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    {result.errors.length > 0 && (
                        <div className='table-scroll' tabIndex={0}>
                            <table className='data-table'>
                                <caption className='text-left'>
                                    {t.errorsCaption}
                                </caption>
                                <thead>
                                    <tr>
                                        <th scope='col'>{t.colRow}</th>
                                        <th scope='col'>{t.colWaId}</th>
                                        <th scope='col'>{t.colError}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {result.errors.map((rowError) => (
                                        <tr key={rowError.index}>
                                            <td className='tabular-nums'>
                                                {rowError.index + 1}
                                            </td>
                                            <td>{rowError.wa_id || '–'}</td>
                                            <td>
                                                {athleteImportErrorMessage(
                                                    rowError.error
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </AdminSection>
            )}
        </>
    );
}

export default function AdminAthletesPage() {
    return (
        <>
            <AdminPageHeader title={t.title} />
            <p className='text-muted'>{t.lead}</p>
            <RoleOnly
                roles={ADMIN_ROLES}
                fallback={<EmptyState message={t.noAccess} />}
            >
                <AthleteImport />
            </RoleOnly>
        </>
    );
}
