import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import VenueCityStats from '@/components/venues/VenueCityStats';
import { EmptyState } from '@/components/EmptyState';
import { Page } from '@/components/ui/Page';
import PictureSlot from '@/components/ui/PictureSlot';
import { fetchVenueBySlug, VenueNotFoundError } from '@/lib/api/venues';
import { fetchVenueCityStats } from '@/lib/lekko/client';
import { ROUTES, venuePath } from '@/lib/routes';
import { absoluteUrl, pageTitle } from '@/lib/seo';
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
        alternates: { canonical: absoluteUrl(venuePath(venue.slug)) },
    };
}

export default async function VenuePage({ params }: Props) {
    const { slug } = await params;
    const venue = await loadVenue(slug);
    if (venue === null) notFound();

    const breadcrumb = (
        <nav aria-label={t.breadcrumb} className='text-[13px] text-muted'>
            <Link
                href={ROUTES.venues}
                className='inline-flex min-h-11 items-center'
            >
                {t.title}
            </Link>
        </nav>
    );
    if (venue === 'error')
        return (
            <Page width='medium'>
                {breadcrumb}
                <EmptyState message={t.error} />
            </Page>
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
        <Page width='medium' className='gap-5'>
            {breadcrumb}
            <article className='flex flex-col gap-5'>
                <header className='flex flex-col gap-2'>
                    <h1 className='text-[34px] leading-[1.08] uppercase sm:text-[44px]'>
                        {venue.name}
                    </h1>
                    <p className='text-lg text-muted'>{venue.city}</p>
                </header>
                {venue.photo_url && (
                    <figure className='flex flex-col gap-1.5'>
                        <PictureSlot
                            src={venue.photo_url}
                            alt={venue.name}
                            priority
                        />
                        {credit && (
                            <figcaption className='text-[13px] text-muted'>
                                {credit}
                            </figcaption>
                        )}
                    </figure>
                )}
                <div className='flex flex-col gap-4 text-[17px] leading-[1.65]'>
                    {venue.description
                        .split(/\n{2,}/)
                        .filter((paragraph) => paragraph.trim())
                        .map((paragraph, index) => (
                            <p key={index} className='whitespace-pre-line'>
                                {paragraph}
                            </p>
                        ))}
                </div>
            </article>
            {stats && (
                <VenueCityStats
                    city={stats.city}
                    attribution={stats.attribution}
                    detailed
                />
            )}
        </Page>
    );
}
