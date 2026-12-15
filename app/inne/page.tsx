import type { Metadata } from 'next';
import Link from 'next/link';
import NewsCard from '@/components/news/NewsCard';
import NewsCategoryBadge from '@/components/news/NewsCategoryBadge';
import { EmptyState } from '@/components/EmptyState';
import { buttonClass } from '@/components/ui/Button';
import FilterPills from '@/components/ui/FilterPills';
import { Page, PageHeader } from '@/components/ui/Page';
import PictureSlot from '@/components/ui/PictureSlot';
import { getNewsByCategories, soft } from '@/lib/api/server';
import { formatDate } from '@/lib/dateUtils';
import { newsCategoryPlural } from '@/lib/newsCategories';
import { newsPostPath, ROUTES } from '@/lib/routes';
import { pageTitle, SITE_NAME } from '@/lib/seo';
import { NewsCategory, OTHER_CATEGORIES } from '@/types/news';
import { txt } from '@/nls/texts';

const t = txt.other;

export const metadata: Metadata = {
    title: pageTitle(t.title),
    description: t.description,
    alternates: { canonical: ROUTES.other },
    openGraph: {
        type: 'website',
        url: ROUTES.other,
        title: t.title,
        description: t.description,
        siteName: SITE_NAME,
        locale: 'pl_PL',
    },
};

function parseCategory(
    value: string | string[] | undefined
): NewsCategory | null {
    const first = Array.isArray(value) ? value[0] : value;
    return OTHER_CATEGORIES.find((category) => category === first) ?? null;
}

export default async function OtherPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const category = parseCategory((await searchParams).kategoria);
    const posts = await soft(
        getNewsByCategories(category ? [category] : OTHER_CATEGORIES)
    );
    const [featured, ...rest] = posts ?? [];

    return (
        <Page>
            <PageHeader title={t.title} lead={t.lead}>
                <FilterPills
                    label={t.filterLabel}
                    className='pt-1'
                    options={[
                        { href: ROUTES.other, label: t.all, active: !category },
                        ...OTHER_CATEGORIES.map((option) => ({
                            href: `${ROUTES.other}?kategoria=${option}`,
                            label:
                                option === 'inne'
                                    ? t.rest
                                    : newsCategoryPlural(option),
                            active: option === category,
                        })),
                    ]}
                />
            </PageHeader>

            {!posts ? (
                <EmptyState message={t.error} />
            ) : !featured ? (
                <EmptyState message={t.empty} />
            ) : (
                <>
                    <article className='on-dark flex flex-wrap overflow-hidden rounded-xl'>
                        {featured.image_url && (
                            <PictureSlot
                                src={featured.image_url}
                                alt=''
                                aspect='aspect-[4/3]'
                                className='flex-[1_1_360px] rounded-none'
                                priority
                            />
                        )}
                        <div className='flex min-w-0 flex-[1_1_420px] flex-col items-start justify-center gap-3 p-6 sm:p-8'>
                            <div className='flex flex-wrap items-center gap-2.5'>
                                <NewsCategoryBadge
                                    category={featured.category}
                                />
                                {featured.published_at && (
                                    <time
                                        dateTime={featured.published_at}
                                        className='text-[13px] text-on-dark-muted'
                                    >
                                        {formatDate(featured.published_at)}
                                    </time>
                                )}
                            </div>
                            <h2 className='text-[26px] leading-[1.15] sm:text-[30px]'>
                                {featured.title}
                            </h2>
                            <p className='text-on-dark-muted'>
                                {featured.excerpt}
                            </p>
                            <Link
                                href={newsPostPath(featured.slug)}
                                className={buttonClass(
                                    'lime',
                                    'md',
                                    'mt-1.5 text-[15px]'
                                )}
                            >
                                {t.read}
                            </Link>
                        </div>
                    </article>
                    {rest.length > 0 && (
                        <div className='flex flex-wrap gap-5'>
                            {rest.map((post) => (
                                <NewsCard
                                    key={post.id}
                                    post={post}
                                    headingLevel='h2'
                                    className='flex-[1_1_420px]'
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </Page>
    );
}
