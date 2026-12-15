'use client';

import Link from 'next/link';
import { RoleOnly } from '@/components/auth/RoleOnly';
import { TYPER_ROLES } from '@/lib/admin';
import Badge from '@/components/ui/Badge';
import { buttonClass } from '@/components/ui/Button';
import { useIsPast } from '@/hooks/useIsPast';
import { ROUTES } from '@/lib/routes';
import { EventDetail } from '@/types/events';
import { txt } from '@/nls/texts';
import { formatDeadline } from './DeadlineDisplay';

const t = txt.typerPage;

export default function EventHeader({
    event,
    totalPoints,
    place,
}: {
    event: EventDetail;
    totalPoints?: number | undefined;
    place?: number | null | undefined;
}) {
    const isPastDeadline = useIsPast(event.deadline);
    const deadline = new Date(event.deadline);

    return (
        <>
            <Link
                href={ROUTES.typer}
                className='inline-flex min-h-11 items-center self-start text-sm font-bold uppercase'
            >
                <span aria-hidden>←&nbsp;</span>
                {t.back}
            </Link>
            <header className='flex flex-wrap items-end justify-between gap-x-6 gap-y-4'>
                <div className='flex min-w-0 flex-[999_1_320px] flex-col gap-2'>
                    <div className='flex flex-wrap items-center gap-2'>
                        {isPastDeadline ? (
                            <Badge>{t.statusClosed}</Badge>
                        ) : (
                            <span className='rounded-md bg-ok-soft px-2 py-[3px] text-xs font-bold text-ok-text uppercase'>
                                {t.statusOpen}
                            </span>
                        )}
                        {event.status === 'draft' && (
                            <span className='rounded-md bg-warn px-2 py-[3px] text-xs font-bold text-warn-text uppercase'>
                                {txt.events.draft}
                            </span>
                        )}
                    </div>
                    <h1 className='text-[32px] leading-tight [overflow-wrap:anywhere] uppercase sm:text-[40px]'>
                        {event.name}
                    </h1>
                    {event.description && (
                        <p className='text-muted'>{event.description}</p>
                    )}
                </div>
                <div className='flex flex-wrap items-stretch gap-3'>
                    <div className='on-dark flex flex-col justify-center gap-0.5 rounded-xl px-[18px] py-3.5'>
                        <span className='text-xs tracking-[1px] text-lime uppercase'>
                            {isPastDeadline ? t.closedLabel : t.closesLabel}
                        </span>
                        <time
                            dateTime={deadline.toISOString()}
                            className='text-xl font-bold'
                        >
                            {formatDeadline(deadline)}
                        </time>
                    </div>
                    {totalPoints != null && (
                        <div className='on-dark flex flex-col justify-center gap-0.5 rounded-xl px-[18px] py-3.5'>
                            <span className='text-xs tracking-[1px] text-lime uppercase'>
                                {t.yourResult}
                            </span>
                            <span className='text-xl font-bold'>
                                {t.pointsShort.replace(
                                    '{points}',
                                    String(totalPoints)
                                )}
                                {place != null &&
                                    ` · ${place}. ${txt.typerPage.place}`}
                            </span>
                        </div>
                    )}
                    <RoleOnly roles={TYPER_ROLES}>
                        <Link
                            href={`/typer/event/${event.id}/admin`}
                            replace
                            className={buttonClass(
                                'outline',
                                'md',
                                'self-center'
                            )}
                        >
                            {txt.forms.edit}
                        </Link>
                    </RoleOnly>
                </div>
            </header>
        </>
    );
}
