import type { Metadata } from 'next';
import RankingWidget from '@/components/rankings/RankingWidget';
import { Page, PageHeader } from '@/components/ui/Page';
import { loadRankings, rankingsSearchKey } from '@/lib/lekko/rankings';
import { absoluteUrl, pageTitle } from '@/lib/seo';
import { rankingsHref, type SearchParams } from '@/lib/worldRankings';
import { txt } from '@/nls/texts';

const t = txt.worldRankings;
type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({
    searchParams,
}: Props): Promise<Metadata> {
    const { state, heading } = await loadRankings(
        rankingsSearchKey(await searchParams)
    );
    return {
        title: pageTitle(`${heading} – ${t.title}`),
        description: t.description,
        alternates: { canonical: absoluteUrl(rankingsHref(state)) },
    };
}

export default async function RankingsPage({ searchParams }: Props) {
    const ranking = await loadRankings(rankingsSearchKey(await searchParams));

    return (
        <Page className='gap-6'>
            <PageHeader title={t.heading} lead={t.lead} />
            <RankingWidget ranking={ranking} />
        </Page>
    );
}
