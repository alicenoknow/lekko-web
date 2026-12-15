'use client';

import { useParams, useRouter } from 'next/navigation';
import AdminPageHeader from '@/components/admin/AdminPageHeader';
import BroadcastsEditor from '@/components/admin/BroadcastsEditor';
import CalendarEventForm from '@/components/admin/CalendarEventForm';
import { LoadingState } from '@/components/LoadingState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { useCalendarEvent, useSaveCalendarEvent } from '@/hooks/useCalendar';
import { txt } from '@/nls/texts';

export default function AdminEditCalendarEventPage() {
    const router = useRouter();
    const id = Number(useParams<{ id: string }>().id);
    const { data: event, isLoading, isError, refetch } = useCalendarEvent(id);
    const save = useSaveCalendarEvent(() => router.push('/admin/calendar'));

    return (
        <>
            <AdminPageHeader
                title={txt.admin.calendar.edit}
                backHref='/admin/calendar'
            />
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : isError || !event ? (
                <QueryErrorState
                    message={txt.admin.calendar.notFound}
                    onRetry={() => void refetch()}
                />
            ) : (
                <div className='flex flex-wrap items-start gap-6'>
                    <div className='min-w-0 flex-[999_1_560px]'>
                        <CalendarEventForm
                            key={event.id}
                            initial={event}
                            isSaving={save.isPending}
                            onSubmit={(input) => save.mutate({ id, input })}
                        />
                    </div>
                    <div className='min-w-0 flex-[1_1_340px]'>
                        <BroadcastsEditor calendarEventId={event.id} />
                    </div>
                </div>
            )}
        </>
    );
}
