'use client';

import RouteError from '@/components/error/RouteError';
import { txt } from '@/nls/texts';

export default function NewsError(props: {
    error: Error & { digest?: string };
    retry: () => void;
}) {
    return <RouteError {...props} message={txt.news.error} />;
}
