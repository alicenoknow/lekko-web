import React from 'react';
import { FaEdit, FaEye, FaEyeSlash, FaTimesCircle } from 'react-icons/fa';
import ActionIcon from '@/components/buttons/ActionIcon';
import { RoleOnly } from '@/components/auth/RoleOnly';
import { TYPER_ROLES } from '@/lib/admin';
import Badge from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useIsPast } from '@/hooks/useIsPast';
import { TyperEvent } from '@/types/events';
import { txt } from '@/nls/texts';
import { DeadlineDisplay } from './DeadlineDisplay';

interface Props {
    event: TyperEvent;
    onEdit: () => void;
    onAdminEdit: () => void;
    onDelete: () => void;
    onToggleStatus: () => void;
    onGoToRanking: () => void;
    isDeleting: boolean;
    isTogglingStatus: boolean;
}

const t = txt.typerPage;

function EventCard({
    event,
    onEdit,
    onAdminEdit,
    onDelete,
    onToggleStatus,
    onGoToRanking,
    isDeleting,
    isTogglingStatus,
}: Props) {
    const isPastDeadline = useIsPast(event.deadline);
    const deadline = new Date(event.deadline);

    return (
        <li
            className={`flex flex-wrap items-center gap-x-6 gap-y-3.5 rounded-xl bg-surface p-5 ${
                isPastDeadline ? 'border border-line' : 'border-2 border-link'
            }`}
        >
            <div className='flex min-w-0 flex-[999_1_300px] flex-col gap-1.5'>
                <div className='flex flex-wrap items-center gap-2'>
                    {isPastDeadline ? (
                        <Badge>{t.statusClosed}</Badge>
                    ) : (
                        <span className='rounded-md bg-ok-soft px-2 py-[3px] text-xs font-bold whitespace-nowrap text-ok-text uppercase'>
                            {t.statusOpen}
                        </span>
                    )}
                    {event.status === 'draft' && (
                        <span className='rounded-md bg-warn px-2 py-[3px] text-xs font-bold text-warn-text uppercase'>
                            {txt.events.draft}
                        </span>
                    )}
                    <DeadlineDisplay
                        deadline={deadline}
                        isPastDeadline={isPastDeadline}
                    />
                </div>
                <h3 className='text-[22px] leading-snug [overflow-wrap:anywhere]'>
                    {event.name}
                </h3>
                {event.description && (
                    <p className='text-sm text-muted-2'>{event.description}</p>
                )}
            </div>
            <div className='flex flex-wrap items-center gap-2'>
                {isPastDeadline ? (
                    <>
                        <Button variant='outline' onClick={onEdit}>
                            {t.seeAnswers}
                        </Button>
                        <Button variant='outline' onClick={onGoToRanking}>
                            {t.ranking}
                        </Button>
                    </>
                ) : (
                    <Button onClick={onEdit}>{t.cta}</Button>
                )}
                <RoleOnly roles={TYPER_ROLES}>
                    <ActionIcon
                        ariaLabel={t.manage}
                        label={<FaEdit aria-hidden />}
                        onClick={onAdminEdit}
                    />
                    <ActionIcon
                        ariaLabel={event.status === 'draft' ? t.show : t.hide}
                        label={
                            event.status === 'draft' ? (
                                <FaEye aria-hidden />
                            ) : (
                                <FaEyeSlash aria-hidden />
                            )
                        }
                        onClick={onToggleStatus}
                        loading={isTogglingStatus}
                        disabled={isTogglingStatus}
                    />
                    <ActionIcon
                        ariaLabel={t.remove}
                        label={<FaTimesCircle aria-hidden />}
                        onClick={onDelete}
                        loading={isDeleting}
                        disabled={isDeleting}
                        variant='danger'
                    />
                </RoleOnly>
            </div>
        </li>
    );
}

export default React.memo(EventCard);
