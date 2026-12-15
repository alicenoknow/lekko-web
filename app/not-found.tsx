import { ButtonLink } from '@/components/ui/Button';
import { Page } from '@/components/ui/Page';
import { ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';

export default function NotFound() {
    return (
        <Page
            width='narrow'
            className='flex-1 items-center justify-center py-20 text-center'
        >
            <p className='font-display text-7xl text-link'>404</p>
            <h1 className='text-3xl uppercase'>{txt.notFound.title}</h1>
            <p className='text-muted'>{txt.notFound.lead}</p>
            <ButtonLink href={ROUTES.home} size='lg'>
                {txt.notFound.home}
            </ButtonLink>
        </Page>
    );
}
