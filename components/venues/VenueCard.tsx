import { venuePath } from '@/lib/routes';
import Link from 'next/link';
import { VenueListItem } from '@/types/venues';

export default function VenueCard({ venue }: { venue: VenueListItem }) {
    return (
        <li>
            <Link
                href={venuePath(venue.slug)}
                className='group flex h-full flex-col overflow-hidden rounded-xl border border-light-gray bg-white text-left shadow-sm transition-shadow duration-300 hover:shadow-md'
            >
                {venue.photo_url ? (
                    <img
                        src={venue.photo_url}
                        alt=''
                        loading='lazy'
                        className='aspect-video w-full bg-primary-dark object-cover'
                    />
                ) : (
                    <div className='aspect-video w-full bg-primary-dark' />
                )}
                <div className='flex flex-col gap-1 p-4'>
                    <h2 className='text-lg font-bold group-hover:underline'>
                        {venue.name}
                    </h2>
                    <p className='text-sm text-grey'>{venue.city}</p>
                </div>
            </Link>
        </li>
    );
}
