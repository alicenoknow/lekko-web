import { redirect } from 'next/navigation';
import { EmptyState } from '@/components/EmptyState';
import PaginationLinks from '@/components/navigation/PaginationLinks';
import ArrowLink from '@/components/ui/ArrowLink';
import Card from '@/components/ui/Card';
import type { loadRankings } from '@/lib/lekko/rankings';
import {
    POLAND_RANKINGS_URL,
    RANKINGS_PATH,
    rankingsHref,
    type RankingsState,
} from '@/lib/worldRankings';
import { txt } from '@/nls/texts';
import RankingsNav from './RankingsNav';
import ToplistTable from './ToplistTable';

const t = txt.worldRankings;

export default function RankingWidget({
    ranking: { events, state, world, polish, heading },
    hrefFor = rankingsHref,
    formAction = RANKINGS_PATH,
    seasonOnly = false,
}: {
    ranking: Awaited<ReturnType<typeof loadRankings>>;
    hrefFor?: (state: RankingsState) => string;
    formAction?: string;
    seasonOnly?: boolean;
}) {
    if (polish?.pagination.is_out_of_range_page)
        redirect(hrefFor({ ...state, page: 1 }));

    const Heading = seasonOnly ? 'h3' : 'h2';
    const rows = world?.rows.slice(0, 10) ?? polish?.rows;
    const unavailable = !events || (events.length > 0 && !rows);

    return (
        <Card className='flex flex-col gap-4'>
            <RankingsNav
                state={state}
                events={events ?? []}
                hrefFor={hrefFor}
                formAction={formAction}
                seasonOnly={seasonOnly}
            />
            <Heading className='text-xl first-letter:uppercase'>
                {heading}
            </Heading>
            {unavailable || !rows?.length ? (
                <EmptyState message={unavailable ? t.unavailable : t.empty} />
            ) : (
                <ToplistTable
                    rows={rows}
                    caption={heading}
                    {...(world && { worldSource: world })}
                />
            )}
            {polish && polish.pagination.total_pages > 1 && (
                <PaginationLinks
                    pagination={polish.pagination}
                    hrefFor={(page) => hrefFor({ ...state, page })}
                />
            )}
            <ArrowLink href={POLAND_RANKINGS_URL} external className='self-end'>
                {t.moreStats}
            </ArrowLink>
        </Card>
    );
}
