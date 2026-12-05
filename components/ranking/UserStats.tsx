import { txt } from '@/nls/texts';

interface UserStatsProps {
    place?: number | null | undefined;
    points?: number | null | undefined;
}

export default function UserStats({ place, points }: UserStatsProps) {
    const hasData =
        place !== undefined &&
        place !== null &&
        points !== undefined &&
        points !== null;

    if (!hasData) return null;

    return (
        <div className='flex flex-row items-center gap-3'>
            <div className='flex flex-col items-end rounded-xl bg-accent-dark px-4 py-2 shadow-lg'>
                <span className='text-sm text-primary-light'>
                    {txt.events.yourPlace}
                </span>
                <span className='text-2xl font-bold text-primary-light'>
                    {place ?? '-'}
                </span>
            </div>
            <div className='flex flex-col items-end rounded-xl bg-accent-dark px-4 py-2 shadow-lg'>
                <span className='text-sm text-primary-light'>
                    {txt.events.yourPoints}
                </span>
                <span className='text-2xl font-bold text-primary-light'>
                    {points ?? '-'}
                </span>
            </div>
        </div>
    );
}
