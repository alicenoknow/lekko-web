import ArrowLink from '@/components/ui/ArrowLink';
import { EmptyState } from '@/components/EmptyState';
import { Page } from '@/components/ui/Page';
import { ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';

export default function NewsPostNotFound() {
    return (
        <Page width='narrow'>
            <EmptyState message={txt.news.notFound} />
            <ArrowLink href={ROUTES.news}>{txt.news.title}</ArrowLink>
        </Page>
    );
}
