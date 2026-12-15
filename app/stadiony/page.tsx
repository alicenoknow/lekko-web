import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import VenueCard from '@/components/venues/VenueCard';
import VenueCityStats from '@/components/venues/VenueCityStats';
import { EmptyState } from '@/components/EmptyState';
import { buttonClass } from '@/components/ui/Button';
import { Page, PageHeader } from '@/components/ui/Page';
import PictureSlot from '@/components/ui/PictureSlot';
import { fetchVenues } from '@/lib/api/venues';
import { fetchVenueCityStats } from '@/lib/lekko/client';
import { ROUTES, venuePath } from '@/lib/routes';
import { absoluteUrl, pageTitle } from '@/lib/seo';
import { txt } from '@/nls/texts';

const t = txt.venues;

export const metadata: Metadata = {
    title: pageTitle(t.title),
    description: t.description,
    alternates: { canonical: absoluteUrl(ROUTES.venues) },
};

export default async function VenuesPage() {
    // Render per request: the backend is not reachable at build time.
    await connection();
    const venues = await fetchVenues().then(
        (res) => res.data,
        () => null
    );
    const featured = venues?.[0];
    // Fails soft: without lekko data the page renders without the block.
    const stats = featured
        ? await fetchVenueCityStats(featured.lekko_city)
        : null;

    return (
        <Page>
            <PageHeader title={t.heading} lead={t.lead} />
            {!venues ? (
                <EmptyState message={t.error} />
            ) : !featured ? (
                <EmptyState message={t.empty} />
            ) : (
                <>
                    <section className='flex flex-wrap overflow-hidden rounded-xl border border-line bg-surface'>
                        <PictureSlot
                            src={featured.photo_url}
                            alt=''
                            aspect='aspect-[16/10]'
                            className='flex-[1_1_420px] rounded-none'
                            priority
                        />
                        <div className='flex min-w-0 flex-[1_1_380px] flex-col items-start justify-center gap-3.5 p-7'>
                            <p className='text-sm text-muted-2'>
                                {t.featured} · {featured.city}
                            </p>
                            <h2 className='text-[32px] leading-[1.1] uppercase'>
                                {featured.name}
                            </h2>
                            <Link
                                href={venuePath(featured.slug)}
                                className={buttonClass('primary')}
                            >
                                {t.see}
                            </Link>
                        </div>
                    </section>
                    {stats && (
                        <VenueCityStats
                            city={stats.city}
                            attribution={stats.attribution}
                        />
                    )}
                    <section className='flex flex-col gap-4'>
                        <h2 className='text-[22px] uppercase'>{t.others}</h2>
                        <ul className='flex flex-wrap gap-5'>
                            {venues.map((venue) => (
                                <VenueCard key={venue.id} venue={venue} />
                            ))}
                        </ul>
                    </section>
                </>
            )}
        </Page>
    );
}
