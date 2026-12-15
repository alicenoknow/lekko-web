import { WorldToplist } from '@/lib/lekko/types';
import { formatDate } from '@/lib/dateUtils';
import { txt } from '@/nls/texts';

const t = txt.worldRankings;

export default function ToplistTable({
    toplist,
    caption,
}: {
    toplist: WorldToplist;
    caption: string;
}) {
    const [sourceBefore, sourceAfter = ''] = t.source.split('{date}');

    return (
        <>
            <div className='table-scroll' tabIndex={0}>
                <table className='data-table'>
                    <caption className='sr-only'>{caption}</caption>
                    <thead>
                        <tr>
                            <th scope='col'>{t.columns.place}</th>
                            <th scope='col'>{t.columns.mark}</th>
                            <th scope='col'>{t.columns.wind}</th>
                            <th scope='col'>{t.columns.athlete}</th>
                            <th scope='col'>{t.columns.country}</th>
                            <th scope='col'>{t.columns.venue}</th>
                            <th scope='col'>{t.columns.date}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {toplist.rows.slice(0, 10).map((row, index) => (
                            <tr key={`${row.place}-${index}`}>
                                <td className='font-bold'>{row.place}</td>
                                <td className='font-bold text-link tabular-nums'>
                                    {row.mark}
                                </td>
                                <td className='tabular-nums'>
                                    {row.wind ?? '–'}
                                </td>
                                <th scope='row' className='!font-bold'>
                                    {row.name}
                                </th>
                                <td>{row.country}</td>
                                <td className='text-muted-2'>
                                    {row.venue || '–'}
                                </td>
                                <td className='text-muted-2 tabular-nums'>
                                    {row.date ? formatDate(row.date) : '–'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className='text-[13px] text-muted'>
                <a
                    href={toplist.sourceUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-flex min-h-11 items-center'
                >
                    <span>
                        {sourceBefore}
                        <time dateTime={toplist.fetchedAt}>
                            {formatDate(toplist.fetchedAt)}
                        </time>
                        {sourceAfter}
                    </span>
                </a>
            </p>
        </>
    );
}
