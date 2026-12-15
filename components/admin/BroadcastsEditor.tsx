'use client';

import { useMemo, useState } from 'react';
import {
    AdminSection,
    FieldRow,
    ROW_ACTION_CLASS,
} from '@/components/admin/AdminSection';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import ConfirmationDialog from '@/components/forms/ConfirmationDialog';
import FormField from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import {
    useBroadcasts,
    useDeleteBroadcast,
    useSaveBroadcast,
} from '@/hooks/useBroadcasts';
import { useConfirmationDialog } from '@/hooks/useConfirmationDialog';
import {
    formatDayHeading,
    formatTime,
    fromWarsawLocal,
    toWarsawLocal,
    warsawDate,
} from '@/lib/broadcasts';
import { isValidUrl } from '@/lib/url';
import { Broadcast, BroadcastInput } from '@/types/broadcasts';
import { txt } from '@/nls/texts';

const t = txt.admin.broadcasts;

const EMPTY = { channel: '', start: '', end: '', url: '', note: '' };

/** Client-side validation; returns a Polish error message or null. */
export function validateBroadcastForm(form: typeof EMPTY): string | null {
    if (!form.channel.trim() || !form.start) return t.requiredFields;
    if (form.end && form.end < form.start) return t.invalidDates;
    if (form.url.trim() && !isValidUrl(form.url.trim()))
        return txt.admin.invalidUrl;
    return null;
}

/** Broadcasts of one calendar event: list, add, edit and delete. */
export default function BroadcastsEditor({
    calendarEventId,
}: {
    calendarEventId: number;
}) {
    const { data, isLoading, isError } = useBroadcasts({
        calendar_event_id: calendarEventId,
    });
    const broadcasts = useMemo(
        () =>
            (data?.data ?? [])
                .filter((b) => b.calendar_event_id === calendarEventId)
                .sort(
                    (a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at)
                ),
        [data, calendarEventId]
    );

    // `null`: form closed; `0`: new broadcast; otherwise the edited id.
    const [editing, setEditing] = useState<number | null>(null);
    const [form, setForm] = useState(EMPTY);
    const [submitted, setSubmitted] = useState(false);
    const close = () => {
        setEditing(null);
        setSubmitted(false);
    };
    const save = useSaveBroadcast(calendarEventId, close);
    const remove = useDeleteBroadcast();
    const deleteConfirm = useConfirmationDialog<number>((id) =>
        remove.mutate(id)
    );
    const error = validateBroadcastForm(form);

    const open = (broadcast?: Broadcast) => {
        setSubmitted(false);
        setEditing(broadcast?.id ?? 0);
        setForm(
            broadcast
                ? {
                      channel: broadcast.channel,
                      start: toWarsawLocal(broadcast.starts_at),
                      end: broadcast.ends_at
                          ? toWarsawLocal(broadcast.ends_at)
                          : '',
                      url: broadcast.url ?? '',
                      note: broadcast.note ?? '',
                  }
                : EMPTY
        );
    };

    const submit = () => {
        setSubmitted(true);
        if (error || editing === null) return;
        const input: BroadcastInput = {
            channel: form.channel.trim(),
            starts_at: fromWarsawLocal(form.start),
            ends_at: form.end ? fromWarsawLocal(form.end) : null,
            url: form.url.trim() || null,
            note: form.note.trim() || null,
        };
        save.mutate(editing ? { id: editing, input } : { input });
    };

    const set =
        (field: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setForm((f) => ({ ...f, [field]: e.target.value }));

    return (
        <AdminSection title={t.section} className='scroll-mt-6'>
            <span id='transmisje' className='sr-only' />
            {isLoading ? null : isError ? (
                <p role='alert' className='text-sm font-bold text-err-2'>
                    {t.loadError}
                </p>
            ) : broadcasts.length === 0 ? (
                <p className='text-sm text-muted-2'>{t.emptyEvent}</p>
            ) : (
                <ul className='flex flex-col'>
                    {broadcasts.map((broadcast) => (
                        <li
                            key={broadcast.id}
                            className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line py-2 first:border-t-0'
                        >
                            <div className='min-w-0'>
                                <p className='font-bold'>
                                    {broadcast.channel}
                                    {broadcast.note && (
                                        <span className='font-normal text-muted-2'>
                                            {' · '}
                                            {broadcast.note}
                                        </span>
                                    )}
                                </p>
                                <p className='text-sm text-muted-2'>
                                    {formatDayHeading(
                                        warsawDate(broadcast.starts_at)
                                    )}
                                    {', '}
                                    {formatTime(broadcast.starts_at)}
                                    {broadcast.ends_at &&
                                        `–${formatTime(broadcast.ends_at)}`}
                                </p>
                            </div>
                            <div className='flex gap-x-3.5'>
                                <button
                                    type='button'
                                    className={ROW_ACTION_CLASS}
                                    onClick={() => open(broadcast)}
                                >
                                    {txt.admin.edit}
                                </button>
                                <button
                                    type='button'
                                    className={`${ROW_ACTION_CLASS} !text-err-2`}
                                    disabled={
                                        remove.isPending &&
                                        remove.variables === broadcast.id
                                    }
                                    onClick={() =>
                                        deleteConfirm.openDialog(broadcast.id)
                                    }
                                >
                                    {txt.admin.delete}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            {editing === null ? (
                <Button
                    variant='outline'
                    className='self-start'
                    onClick={() => open()}
                >
                    <span aria-hidden>+</span> {t.add}
                </Button>
            ) : (
                // Not a <form>: this sits next to the event form, not in it.
                <div
                    role='group'
                    aria-label={editing ? t.editing : t.new}
                    className='flex flex-col gap-4 rounded-lg bg-ground p-4'
                >
                    <h3 className='font-sans text-sm font-bold uppercase'>
                        {editing ? t.editing : t.new}
                    </h3>
                    <FieldRow>
                        <FormField
                            id='broadcast-channel'
                            label={t.fieldChannel}
                            value={form.channel}
                            onChange={set('channel')}
                            placeholder={t.channelPlaceholder}
                            className=''
                            required
                        />
                        <FormField
                            id='broadcast-start'
                            label={t.fieldStart}
                            type='datetime-local'
                            value={form.start}
                            onChange={set('start')}
                            className=''
                            required
                        />
                        <FormField
                            id='broadcast-end'
                            label={t.fieldEnd}
                            type='datetime-local'
                            value={form.end}
                            onChange={set('end')}
                            className=''
                        />
                    </FieldRow>
                    <FieldRow>
                        <FormField
                            id='broadcast-url'
                            label={t.fieldUrl}
                            type='url'
                            value={form.url}
                            onChange={set('url')}
                            placeholder='https://'
                            className=''
                        />
                        <FormField
                            id='broadcast-note'
                            label={t.fieldNote}
                            value={form.note}
                            onChange={set('note')}
                            placeholder={t.notePlaceholder}
                            className=''
                        />
                    </FieldRow>
                    {submitted && error && (
                        <ErrorMessage errorMessage={error} />
                    )}
                    <div className='flex flex-wrap gap-2'>
                        <Button loading={save.isPending} onClick={submit}>
                            {txt.admin.save}
                        </Button>
                        <Button variant='ghost' onClick={close}>
                            {t.cancel}
                        </Button>
                    </div>
                </div>
            )}
            <ConfirmationDialog
                isOpen={deleteConfirm.isOpen}
                title={t.deleteTitle}
                description={t.deleteConfirm}
                onConfirm={deleteConfirm.handleConfirm}
                onCancel={deleteConfirm.handleCancel}
                confirmLabel={txt.forms.confirm}
                cancelLabel={txt.forms.cancel}
            />
        </AdminSection>
    );
}
