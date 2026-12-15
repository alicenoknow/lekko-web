'use client';

import { useEffect } from 'react';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import { logger } from '@/lib/logger';

interface Props {
    error: Error & { digest?: string };
    retry: () => void;
    message: string;
}

/** Shared body for route `error.tsx` files of server-rendered pages. */
export default function RouteError({ error, retry, message }: Props) {
    useEffect(() => {
        logger.error('Route render error', error);
    }, [error]);

    return <QueryErrorState message={message} onRetry={retry} />;
}
