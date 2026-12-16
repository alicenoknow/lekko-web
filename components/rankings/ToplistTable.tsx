import type { RankingRow } from '@/lib/lekko/types';
import { formatDate } from '@/lib/dateUtils';
import { txt } from '@/nls/texts';
import RankingCountry from './RankingCountry';

const t = txt.worldRankings;

export default function ToplistTable({
    rows,
    caption,
    worldSource,
}: {
    rows: readonly RankingRow[];
    caption: string;
    worldSource?: { sourceUrl: string; fetchedAt: string };
}) {
    const [sourceBefore, sourceAfter = ''] = t.source.split('{date}');

    return (
        <>
            <div className='table-scroll' tabIndex={0}>
                <table className='data-table'>
                    <caption className='sr-only'>{caption}</caption>
                    <thead>
                        <tr>
                            <th scope='col' className='w-14 text-center'>
                                {t.columns.place}
                            </th>
                            <th scope='col'>{t.columns.athlete}</th>
                            <th scope='col' className='text-right'>
                                {t.columns.mark}
                            </th>
                            <th scope='col' className='text-right'>
                                {t.columns.wind}
                            </th>
                            <th scope='col'>{t.columns.venue}</th>
                            <th scope='col'>{t.columns.date}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, index) => (
                            <tr
                                key={`${row.place}-${index}`}
                                className='odd:bg-surface even:bg-ground hover:bg-tint'
                            >
                                <td className='text-center font-semibold text-muted tabular-nums'>
                                    {row.place}
                                </td>
                                <th scope='row' className='font-semibold'>
                                    <span className='flex flex-wrap items-center gap-x-2.5 gap-y-1'>
                                        <span>{row.name}</span>
                                        {worldSource && row.country && (
                                            <RankingCountry
                                                code={row.country}
                                            />
                                        )}
                                    </span>
                                </th>
                                <td className='text-right text-base font-bold whitespace-nowrap text-link tabular-nums'>
                                    {row.mark}
                                </td>
                                <td className='text-right whitespace-nowrap text-muted-2 tabular-nums'>
                                    {row.wind ?? '–'}
                                </td>
                                <td className='text-muted-2'>
                                    {row.venue || '–'}
                                </td>
                                <td className='text-sm text-muted-2 tabular-nums'>
                                    {row.date ? formatDate(row.date) : '–'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {worldSource && (
                <p className='text-[13px] text-muted'>
                    <a
                        href={worldSource.sourceUrl}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='inline-flex min-h-11 items-center'
                    >
                        <span>
                            {sourceBefore}
                            <time dateTime={worldSource.fetchedAt}>
                                {formatDate(worldSource.fetchedAt)}
                            </time>
                            {sourceAfter}
                        </span>
                    </a>
                </p>
            )}
        </>
    );
}
