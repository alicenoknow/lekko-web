import { BroadcastDay, formatDayHeading, formatTime } from '@/lib/broadcasts';
import { BroadcastWithEvent } from '@/types/broadcasts';
import { txt } from '@/nls/texts';

function BroadcastRow({ broadcast }: { broadcast: BroadcastWithEvent }) {
    return (
        <li className='flex flex-col gap-3 rounded-xl border border-light-gray bg-white p-4 text-left shadow-sm md:flex-row md:items-center'>
            <p className='shrink-0 text-xl font-bold tabular-nums md:w-36'>
                <time dateTime={broadcast.starts_at}>
                    {formatTime(broadcast.starts_at)}
                </time>
                {broadcast.ends_at && (
                    <span className='text-base font-normal text-grey'>
                        {'–'}
                        <time dateTime={broadcast.ends_at}>
                            {formatTime(broadcast.ends_at)}
                        </time>
                    </span>
                )}
            </p>
            <div className='flex flex-1 flex-col gap-1'>
                <div className='flex flex-wrap items-center gap-2'>
                    <span className='rounded-full bg-primary-dark px-3 py-0.5 text-xs font-semibold text-primary-light uppercase'>
                        {broadcast.channel}
                    </span>
                    {broadcast.note && (
                        <span className='text-sm text-grey'>
                            {broadcast.note}
                        </span>
                    )}
                </div>
                <h3 className='text-lg font-bold'>{broadcast.event.name}</h3>
                <p className='text-sm text-grey'>{broadcast.event.location}</p>
            </div>
            {broadcast.url && (
                <a
                    href={broadcast.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='shrink-0 self-start rounded-lg border border-accent-dark px-3 py-1 text-sm font-semibold text-accent-dark uppercase hover:bg-accent-dark hover:text-primary-light md:self-center'
                >
                    {txt.broadcasts.watch}
                </a>
            )}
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
            <h2 className='flex items-baseline gap-2 text-left text-xl font-bold'>
                {label && (
                    <span className='rounded bg-accent-light px-2 text-base uppercase'>
                        {label}
                    </span>
                )}
                <time dateTime={day.date} className='first-letter:uppercase'>
                    {formatDayHeading(day.date)}
                </time>
            </h2>
            <ul className='flex flex-col gap-3'>
                {day.broadcasts.map((broadcast) => (
                    <BroadcastRow key={broadcast.id} broadcast={broadcast} />
                ))}
            </ul>
        </section>
    );
}
