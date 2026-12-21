import { useEffect } from 'react';
import { pageTitle } from '@/lib/seo';

export function useDocumentTitle(title: string | null | undefined) {
    useEffect(() => {
        if (title) document.title = pageTitle(title);
    }, [title]);
}
