import Link from 'next/link';
import { FaArrowLeft } from 'react-icons/fa';
import { EmptyState } from '@/components/EmptyState';
import { ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';

export default function NewsPostNotFound() {
    return (
        <>
            <Link
                href={ROUTES.news}
                className='flex items-center gap-2 self-start text-sm font-semibold uppercase hover:text-grey'
            >
                <FaArrowLeft /> {txt.news.back}
            </Link>
            <EmptyState message={txt.news.notFound} />
        </>
    );
}
