import { NewsStatus } from '@/types/news';
import { txt } from '@/nls/texts';

export default function StatusBadge({ status }: { status: NewsStatus }) {
    return status === 'draft' ? (
        <span className='rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-700'>
            {txt.admin.news.draft}
        </span>
    ) : (
        <span className='rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700'>
            {txt.admin.news.published}
        </span>
    );
}
