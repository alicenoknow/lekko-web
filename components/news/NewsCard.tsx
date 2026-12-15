import Link from 'next/link';
import { memo } from 'react';
import { NewsListItem } from '@/types/news';
import { formatDate } from '@/lib/dateUtils';
import { newsPostPath } from '@/lib/routes';
import { txt } from '@/nls/texts';

function NewsCard({ post }: { post: NewsListItem }) {
    return (
        <article className='group overflow-hidden rounded-xl border border-light-gray bg-white text-left shadow-sm transition-shadow duration-300 hover:shadow-md'>
            <Link
                href={newsPostPath(post.slug)}
                className='flex flex-col md:flex-row'
            >
                {post.image_url && (
                    <img
                        src={post.image_url}
                        alt=''
                        loading='lazy'
                        className='h-40 w-full shrink-0 bg-primary-dark object-cover md:h-auto md:w-56'
                    />
                )}
                <div className='flex flex-1 flex-col gap-2 p-5'>
                    {post.published_at && (
                        <time
                            dateTime={post.published_at}
                            className='text-sm text-grey'
                        >
                            {formatDate(post.published_at)}
                        </time>
                    )}
                    <h2 className='text-lg font-bold md:text-xl'>
                        {post.title}
                    </h2>
                    <p className='text-sm text-grey md:text-base'>
                        {post.excerpt}
                    </p>
                    <span className='mt-auto pt-2 text-sm font-semibold text-accent-dark uppercase group-hover:underline'>
                        {txt.news.readMore}
                    </span>
                </div>
            </Link>
        </article>
    );
}

export default memo(NewsCard);
