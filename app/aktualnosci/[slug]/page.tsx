'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { FaArrowLeft } from 'react-icons/fa';
import { useNewsPost } from '@/hooks/useNews';
import { NewsNotFoundError } from '@/lib/api/news';
import { EmptyState } from '@/components/EmptyState';
import { LoadingState } from '@/components/LoadingState';
import { QueryErrorState } from '@/components/error/QueryErrorState';
import NewsBody from '@/components/news/NewsBody';
import { formatDate } from '@/lib/dateUtils';
import { ROUTES } from '@/lib/routes';
import { txt } from '@/nls/texts';

export default function NewsPostPage() {
    const { slug } = useParams<{ slug: string }>();
    const { data: post, isLoading, error, refetch } = useNewsPost(slug);

    return (
        <>
            <Link
                href={ROUTES.news}
                className='flex items-center gap-2 self-start text-sm font-semibold uppercase hover:text-grey'
            >
                <FaArrowLeft /> {txt.news.back}
            </Link>
            {isLoading ? (
                <LoadingState className='flex justify-center py-8' />
            ) : error instanceof NewsNotFoundError ? (
                <EmptyState message={txt.news.notFound} />
            ) : error || !post ? (
                <QueryErrorState
                    message={txt.news.error}
                    onRetry={() => void refetch()}
                />
            ) : (
                <article className='flex flex-col gap-4 text-left'>
                    <title>{`${post.title} | Lekkoatletawka`}</title>
                    {post.published_at && (
                        <time
                            dateTime={post.published_at}
                            className='text-sm text-grey'
                        >
                            {formatDate(post.published_at)}
                        </time>
                    )}
                    <h1 className='text-3xl font-bold'>{post.title}</h1>
                    {post.image_url && (
                        <img
                            src={post.image_url}
                            alt=''
                            className='max-h-96 w-full rounded-xl bg-primary-dark object-cover'
                        />
                    )}
                    <NewsBody content={post.content} />
                </article>
            )}
        </>
    );
}
