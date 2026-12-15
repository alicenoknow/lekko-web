import Link from 'next/link';
import PictureSlot from '@/components/ui/PictureSlot';
import { venuePath } from '@/lib/routes';
import { VenueListItem } from '@/types/venues';

export default function VenueCard({ venue }: { venue: VenueListItem }) {
    return (
        <li className='flex min-w-0 flex-[1_1_240px]'>
            <Link
                href={venuePath(venue.slug)}
                className='group flex w-full flex-col overflow-hidden rounded-xl border border-line bg-surface text-fg hover:border-fg hover:no-underline'
            >
                <PictureSlot
                    src={venue.photo_url}
                    alt=''
                    aspect='aspect-[16/10]'
                    className='rounded-none'
                />
                <span className='flex flex-col gap-1.5 p-4'>
                    <span className='text-lg font-bold group-hover:underline'>
                        {venue.name}
                    </span>
                    <span className='text-sm text-muted-2'>{venue.city}</span>
                </span>
            </Link>
        </li>
    );
}
