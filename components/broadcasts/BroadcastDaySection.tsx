import Link from 'next/link';
import Badge from '@/components/ui/Badge';
import { buttonClass } from '@/components/ui/Button';
import { BroadcastDay, formatDayHeading, formatTime } from '@/lib/broadcasts';
import { calendarEventAnchor, calendarPath } from '@/lib/routes';
import { BroadcastWithEvent } from '@/types/broadcasts';
import { txt } from '@/nls/texts';

function BroadcastRow({
    broadcast,
    date,
}: {
    broadcast: BroadcastWithEvent;
    date: string;
}) {
    return (
        <li className='flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-xl border border-line bg-surface px-5 py-4'>
            <p className='flex-[0_0_96px] text-[26px] leading-tight font-bold tabular-nums'>
                <time dateTime={broadcast.starts_at}>
                    {formatTime(broadcast.starts_at)}
                </time>
                {broadcast.ends_at && (
                    <span className='block text-sm font-normal text-muted-2'>
                        {'do '}
                        <time dateTime={broadcast.ends_at}>
                            {formatTime(broadcast.ends_at)}
                        </time>
                    </span>
                )}
            </p>
            <div className='flex min-w-0 flex-[999_1_260px] flex-col gap-[3px]'>
                <h3 className='font-sans text-lg font-bold'>
                    <Link
                        href={`${calendarPath(date.slice(0, 7))}#${calendarEventAnchor(broadcast.event.id)}`}
                        className='inline-flex min-h-11 items-center text-fg'
                    >
                        {broadcast.event.name}
                    </Link>
                </h3>
                <p className='text-sm text-muted-2'>
                    {[broadcast.event.location, broadcast.note]
                        .filter(Boolean)
                        .join(' · ')}
                </p>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
                <span className='rounded-md bg-ground px-3 py-1.5 text-sm font-bold'>
                    {broadcast.channel}
                </span>
                {broadcast.url && (
                    <a
                        href={broadcast.url}
                        target='_blank'
                        rel='noopener noreferrer'
                        className={buttonClass('outline', 'sm')}
                    >
                        {txt.broadcasts.watch}
                    </a>
                )}
            </div>
        </li>
    );
}

export default function BroadcastDaySection({
    day,
    label,
}: {
    day: BroadcastDay;
    /** "Dziś" / "Jutro", shown before the date. */
    label?: string | undefined;
}) {
    return (
        <section className='flex flex-col gap-3'>
            <h2 className='flex flex-wrap items-center gap-2 border-b-2 border-fg pb-2 text-lg uppercase'>
                {label && <Badge tone='lime'>{label}</Badge>}
                <time dateTime={day.date}>{formatDayHeading(day.date)}</time>
            </h2>
            <ul className='flex flex-col gap-3'>
                {day.broadcasts.map((broadcast) => (
                    <BroadcastRow
                        key={broadcast.id}
                        broadcast={broadcast}
                        date={day.date}
                    />
                ))}
            </ul>
        </section>
    );
}
