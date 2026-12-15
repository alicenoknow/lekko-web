import { txt } from '@/nls/texts';

interface UserStatsProps {
    username: string;
    place?: number | null | undefined;
    points?: number | null | undefined;
}

function Stat({ value, label }: { value: number; label: string }) {
    return (
        <div className='flex-[1_1_130px] rounded-lg bg-on-dark/10 px-4 py-3'>
            <dd className='text-2xl font-bold text-lime tabular-nums'>
                {value}
            </dd>
            <dt className='text-xs text-on-dark-muted uppercase'>{label}</dt>
        </div>
    );
}

/** Dark "your season" panel with the player's points and place. */
export default function UserStats({ username, place, points }: UserStatsProps) {
    const hasData = place != null && points != null;

    return (
        <section className='on-dark flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl p-5'>
            <div className='flex min-w-0 flex-[999_1_240px] flex-col gap-1'>
                <p className='text-xs tracking-[1px] text-lime uppercase'>
                    {txt.typerPage.yourSeason}
                </p>
                <p className='text-xl font-bold [overflow-wrap:anywhere]'>
                    {username}
                </p>
            </div>
            {hasData && (
                <dl className='flex flex-[1_1_280px] flex-wrap gap-3'>
                    <Stat value={points} label={txt.typerPage.points} />
                    <Stat value={place} label={txt.typerPage.place} />
                </dl>
            )}
        </section>
    );
}
