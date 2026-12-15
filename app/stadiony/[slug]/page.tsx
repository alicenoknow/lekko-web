import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { FaArrowLeft } from 'react-icons/fa';
import VenueCityStats from '@/components/venues/VenueCityStats';
import { EmptyState } from '@/components/EmptyState';
import { fetchVenueBySlug, VenueNotFoundError } from '@/lib/api/venues';
import { fetchVenueCityStats } from '@/lib/lekko/client';
import { absoluteUrl, pageTitle } from '@/lib/site';
import { txt } from '@/nls/texts';

const t = txt.venues;

type Props = { params: Promise<{ slug: string }> };

/** The venue, `null` when it does not exist, `'error'` when the API failed. */
const loadVenue = cache(async (slug: string) => {
    try {
        return await fetchVenueBySlug(slug);
    } catch (error) {
        return error instanceof VenueNotFoundError ? null : 'error';
    }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const venue = await loadVenue(slug);
    // A missing venue is turned into a 404 by the page itself.
    if (venue === null || venue === 'error')
        return { title: pageTitle(t.title) };
    return {
        title: pageTitle(`${venue.name}, ${venue.city}`),
        description:
            venue.description.split('\n')[0]?.slice(0, 160) || t.description,
        alternates: { canonical: absoluteUrl(`/stadiony/${venue.slug}`) },
    };
}

export default async function VenuePage({ params }: Props) {
    const { slug } = await params;
    const venue = await loadVenue(slug);
    if (venue === null) notFound();

    const back = (
        <Link
            href='/stadiony'
            className='flex items-center gap-2 self-start text-sm font-semibold uppercase hover:text-grey'
        >
            <FaArrowLeft /> {t.back}
        </Link>
    );
    if (venue === 'error')
        return (
            <>
                {back}
                <EmptyState message={t.error} />
            </>
        );

    // Fails soft: without lekko data the page renders without the block.
    const stats = await fetchVenueCityStats(venue.lekko_city);
    const credit = [
        venue.photo_author &&
            t.photoCredit.replace('{author}', venue.photo_author),
        venue.photo_licence &&
            t.photoLicence.replace('{licence}', venue.photo_licence),
    ]
        .filter(Boolean)
        .join(', ');

    return (
        <>
            {back}
            <article className='flex flex-col gap-4 text-left'>
                <header>
                    <h1 className='text-3xl font-bold'>{venue.name}</h1>
                    <p className='text-lg text-grey'>{venue.city}</p>
                </header>
                {venue.photo_url && (
                    <figure className='flex flex-col gap-1'>
                        <img
                            src={venue.photo_url}
                            alt={venue.name}
                            className='max-h-96 w-full rounded-xl bg-primary-dark object-cover'
                        />
                        {credit && (
                            <figcaption className='text-xs text-grey'>
                                {credit}
                            </figcaption>
                        )}
                    </figure>
                )}
                {venue.description
                    .split(/\n{2,}/)
                    .filter((paragraph) => paragraph.trim())
                    .map((paragraph, index) => (
                        <p key={index} className='whitespace-pre-line'>
                            {paragraph}
                        </p>
                    ))}
            </article>
            {stats && (
                <VenueCityStats
                    city={stats.city}
                    attribution={stats.attribution}
                />
            )}
        </>
    );
}
