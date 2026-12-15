import { NewsStatus } from '@/types/news';
import { txt } from '@/nls/texts';

export default function StatusBadge({ status }: { status: NewsStatus }) {
    const draft = status === 'draft';
    return (
        <span
            className={`inline-block rounded-md px-2 py-[3px] text-xs font-bold whitespace-nowrap uppercase ${
                draft ? 'bg-warn text-warn-text' : 'bg-ok-soft text-ok-text'
            }`}
        >
            {draft ? txt.admin.news.draft : txt.admin.news.published}
        </span>
    );
}
