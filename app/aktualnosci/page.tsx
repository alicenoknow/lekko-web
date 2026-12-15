import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import NewsCard from '@/components/news/NewsCard';
import PaginationLinks from '@/components/navigation/PaginationLinks';
import { EmptyState } from '@/components/EmptyState';
import { getNews } from '@/lib/api/server';
import { newsListPath, ROUTES } from '@/lib/routes';
import { pageTitle, SITE_NAME } from '@/lib/seo';
import { txt } from '@/nls/texts';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function parsePage(value: string | string[] | undefined): number {
    const parsed = Number.parseInt(
        (Array.isArray(value) ? value[0] : value) ?? '',
        10
    );
    return Number.isNaN(parsed) || parsed < 1 ? 1 : parsed;
}

export async function generateMetadata({
    searchParams,
}: {
    searchParams: SearchParams;
}): Promise<Metadata> {
    const page = parsePage((await searchParams).page);
    const title =
        page > 1
            ? `${txt.news.title} – ${txt.events.page.toLowerCase()} ${page}`
            : txt.news.title;
    return {
        title: pageTitle(title),
        description: txt.news.description,
        alternates: { canonical: newsListPath(page) },
        openGraph: {
            type: 'website',
            url: newsListPath(page),
            title,
            description: txt.news.description,
            siteName: SITE_NAME,
            locale: 'pl_PL',
        },
    };
}

export default async function NewsPage({
    searchParams,
}: {
    searchParams: SearchParams;
}) {
    const page = parsePage((await searchParams).page);
    const { data: posts, pagination_info } = await getNews(page);
    if (pagination_info.is_out_of_range_page && page > 1) redirect(ROUTES.news);

    return (
        <>
            <h1 className='common-page-title text-left'>{txt.news.title}</h1>
            {posts.length === 0 ? (
                <EmptyState message={txt.news.empty} />
            ) : (
                <div className='flex flex-col gap-4'>
                    {posts.map((post) => (
                        <NewsCard key={post.id} post={post} />
                    ))}
                    {pagination_info.total_pages > 1 && (
                        <PaginationLinks
                            pagination={pagination_info}
                            hrefFor={newsListPath}
                        />
                    )}
                </div>
            )}
        </>
    );
}
