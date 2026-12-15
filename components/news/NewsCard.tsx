import Link from 'next/link';
import { memo } from 'react';
import { NewsListItem } from '@/types/news';
import { formatDate } from '@/lib/dateUtils';
import { newsPostPath } from '@/lib/routes';
import { txt } from '@/nls/texts';
import NewsCategoryBadge from './NewsCategoryBadge';

interface Props {
    post: NewsListItem;
    /** Text of the link at the bottom of the card. */
    cta?: string;
    headingLevel?: 'h2' | 'h3';
    className?: string;
}

/** Article teaser; the title link stretches over the whole card. */
function NewsCard({
    post,
    cta = txt.news.readMore,
    headingLevel: Heading = 'h3',
    className = 'flex-[1_1_260px]',
}: Props) {
    return (
        <article
            className={`relative flex min-w-0 flex-col gap-2.5 rounded-xl border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] focus-within:border-link hover:border-line-2 ${className}`}
        >
            <div className='flex items-center justify-between gap-2'>
                <NewsCategoryBadge category={post.category} />
                {post.published_at && (
                    <time
                        dateTime={post.published_at}
                        className='text-[13px] text-muted-2'
                    >
                        {formatDate(post.published_at)}
                    </time>
                )}
            </div>
            <Heading className='text-xl leading-tight'>
                <Link
                    href={newsPostPath(post.slug)}
                    className='text-fg after:absolute after:inset-0 after:rounded-xl hover:no-underline'
                >
                    {post.title}
                </Link>
            </Heading>
            <p className='text-[15px] leading-normal text-muted-2'>
                {post.excerpt}
            </p>
            <span
                aria-hidden
                className='mt-auto pt-3 text-sm font-bold text-link uppercase'
            >
                {cta}
            </span>
        </article>
    );
}

export default memo(NewsCard);
