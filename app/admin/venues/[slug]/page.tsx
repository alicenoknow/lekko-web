'use client';

import { useParams, useRouter } from 'next/navigation';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import VenueForm from '@/components/admin/VenueForm';
import { LoadingState } from '@/components/LoadingState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { useSaveVenue, useVenue } from '@/hooks/useVenues';
import { txt } from '@/nls/texts';

export default function AdminEditVenuePage() {
    const router = useRouter();
    // The API reads venues by slug; writes use the id of the loaded venue.
    const slug = decodeURIComponent(useParams<{ slug: string }>().slug);
    const { data: venue, isLoading, isError, refetch } = useVenue(slug);
    const save = useSaveVenue(() => router.push('/admin/venues'));

    return (
        <>
            <AdminPageHeader
                title={txt.admin.venues.edit}
                backHref='/admin/venues'
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError || !venue ? (
                <QueryErrorState
                    message={txt.admin.venues.notFound}
                    onRetry={() => void refetch()}
                />
            ) : (
                <VenueForm
                    key={venue.id}
                    initial={venue}
                    isSaving={save.isPending}
                    onSubmit={(input) => save.mutate({ id: venue.id, input })}
                />
            )}
        </>
    );
}
