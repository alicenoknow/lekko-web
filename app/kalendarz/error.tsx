'use client';

import RouteError from '@/components/error/RouteError';
import { txt } from '@/nls/texts';

export default function CalendarError(props: {
    error: Error & { digest?: string };
    retry: () => void;
}) {
    return <RouteError {...props} message={txt.calendar.error} />;
}
