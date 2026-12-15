import type { Metadata } from 'next';
import Link from 'next/link';
import NewsCard from '@/components/news/NewsCard';
import { EmptyState } from '@/components/EmptyState';
import { buttonClass } from '@/components/ui/Button';
import { Page, PageHeader } from '@/components/ui/Page';
import { getNewsByCategories, soft } from '@/lib/api/server';
import { ROUTES } from '@/lib/routes';
import { pageTitle, SITE_NAME } from '@/lib/seo';
import { FUN_CATEGORIES } from '@/types/news';
import { txt } from '@/nls/texts';

const t = txt.fun;

export const revalidate = 300;

export const metadata: Metadata = {
    title: pageTitle(t.title),
    description: t.description,
    alternates: { canonical: ROUTES.fun },
    openGraph: {
        type: 'website',
        url: ROUTES.fun,
        title: t.title,
        description: t.description,
        siteName: SITE_NAME,
        locale: 'pl_PL',
    },
};

export default async function FunPage() {
    const posts = await soft(getNewsByCategories(FUN_CATEGORIES));
    const sections = FUN_CATEGORIES.map((category) => ({
        category,
        posts: (posts ?? []).filter((post) => post.category === category),
    })).filter((section) => section.posts.length > 0);

    return (
        <Page className='gap-9'>
            <PageHeader title={t.title} lead={t.lead} />

            <section className='flex flex-wrap items-center justify-between gap-6 rounded-xl bg-accent p-6 text-on-dark sm:p-8'>
                <div className='flex min-w-0 flex-[999_1_380px] flex-col gap-2.5'>
                    <p className='text-xs tracking-[1px] text-lime uppercase'>
                        {t.typerLabel}
                    </p>
                    <h2 className='text-[26px] leading-[1.1] uppercase sm:text-[32px]'>
                        {t.typerTitle}
                    </h2>
                    <p className='max-w-[520px] leading-normal text-on-accent-muted'>
                        {t.typerLead}
                    </p>
                </div>
                <div className='flex flex-wrap gap-2.5'>
                    <Link
                        href={ROUTES.typer}
                        className={buttonClass('lime', 'lg')}
                    >
                        {t.typerCta}
                    </Link>
                    <Link
                        href={`${ROUTES.typer}/ranking`}
                        className='inline-flex min-h-12 items-center rounded-lg border border-on-dark px-6 font-bold text-on-dark uppercase hover:bg-on-dark hover:text-on-lime hover:no-underline'
                    >
                        {t.typerRanking}
                    </Link>
                </div>
            </section>

            {!posts ? (
                <EmptyState message={t.error} />
            ) : sections.length === 0 ? (
                <EmptyState message={t.empty} />
            ) : (
                sections.map(({ category, posts: items }) => (
                    <section key={category} className='flex flex-col gap-3.5'>
                        <h2 className='text-[22px] uppercase'>
                            {t.sections[category]}
                        </h2>
                        <div className='flex flex-wrap gap-5'>
                            {items.map((post) => (
                                <NewsCard
                                    key={post.id}
                                    post={post}
                                    cta={t.readReview}
                                    className='flex-[1_1_240px]'
                                />
                            ))}
                        </div>
                    </section>
                ))
            )}
        </Page>
    );
}
