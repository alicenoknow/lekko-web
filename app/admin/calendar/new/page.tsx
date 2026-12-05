'use client';

import { useRouter } from 'next/navigation';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import CalendarEventForm from '@/components/admin/CalendarEventForm';
import { useSaveCalendarEvent } from '@/hooks/useCalendar';
import { txt } from '@/nls/texts';

export default function AdminNewCalendarEventPage() {
    const router = useRouter();
    const save = useSaveCalendarEvent(() => router.push('/admin/calendar'));

    return (
        <>
            <AdminPageHeader
                title={txt.admin.calendar.create}
                backHref='/admin/calendar'
            />
            <CalendarEventForm
                isSaving={save.isPending}
                onSubmit={(input) => save.mutate({ input })}
            />
        </>
    );
}
