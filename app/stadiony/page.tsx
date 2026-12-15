import type { Metadata } from 'next';
import { connection } from 'next/server';
import VenueCard from '@/components/venues/VenueCard';
import { EmptyState } from '@/components/EmptyState';
import { fetchVenues } from '@/lib/api/venues';
import { absoluteUrl, pageTitle } from '@/lib/site';
import { txt } from '@/nls/texts';

export const metadata: Metadata = {
    title: pageTitle(txt.venues.title),
    description: txt.venues.description,
    alternates: { canonical: absoluteUrl('/stadiony') },
};

export default async function VenuesPage() {
    // Render per request: the backend is not reachable at build time.
    await connection();
    const venues = await fetchVenues().then(
        (res) => res.data,
        () => null
    );

    return (
        <>
            <header className='flex flex-col gap-2 text-left'>
                <h1 className='common-page-title'>{txt.venues.title}</h1>
                <p className='text-grey'>{txt.venues.lead}</p>
            </header>
            {!venues ? (
                <EmptyState message={txt.venues.error} />
            ) : venues.length === 0 ? (
                <EmptyState message={txt.venues.empty} />
            ) : (
                <ul className='grid gap-4 sm:grid-cols-2'>
                    {venues.map((venue) => (
                        <VenueCard key={venue.id} venue={venue} />
                    ))}
                </ul>
            )}
        </>
    );
}
