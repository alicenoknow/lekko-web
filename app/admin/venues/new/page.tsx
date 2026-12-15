'use client';

import { useRouter } from 'next/navigation';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import VenueForm from '@/components/admin/VenueForm';
import { useSaveVenue } from '@/hooks/useVenues';
import { txt } from '@/nls/texts';

export default function AdminNewVenuePage() {
    const router = useRouter();
    const save = useSaveVenue(() => router.push('/admin/venues'));

    return (
        <>
            <AdminPageHeader
                title={txt.admin.venues.create}
                backHref='/admin/venues'
            />
            <VenueForm
                isSaving={save.isPending}
                onSubmit={(input) => save.mutate({ input })}
            />
        </>
    );
}
