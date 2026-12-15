'use client';

import { useRouter } from 'next/navigation';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import CalendarEventForm from '@/components/admin/CalendarEventForm';
import { useSaveCalendarEvent } from '@/hooks/useCalendar';
import { txt } from '@/nls/texts';

export default function AdminNewCalendarEventPage() {
    const router = useRouter();
    const save = useSaveCalendarEvent((event) =>
        // Straight to the edit screen, where broadcasts can be added.
        router.push(`/admin/calendar/${event.id}`)
    );

    return (
        <>
            <AdminPageHeader
                title={txt.admin.calendar.create}
                backHref='/admin/calendar'
            />
            <p className='text-sm text-muted'>{txt.admin.calendar.saveFirst}</p>
            <CalendarEventForm
                isSaving={save.isPending}
                onSubmit={(input) => save.mutate({ input })}
            />
        </>
    );
}
