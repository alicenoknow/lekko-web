import { WorldToplist } from '@/lib/lekko/types';
import { formatDate } from '@/lib/dateUtils';
import { txt } from '@/nls/texts';

const t = txt.worldRankings;
const cell = 'px-3 py-2';

export default function ToplistTable({ toplist }: { toplist: WorldToplist }) {
    const [sourceBefore, sourceAfter = ''] = t.source.split('{date}');

    return (
        <div className='flex flex-col gap-3 text-left'>
            <div className='overflow-x-auto rounded-xl border border-light-gray bg-white shadow-sm'>
                <table className='w-full text-sm md:text-base'>
                    <thead className='bg-primary-dark text-left text-xs text-primary-light uppercase'>
                        <tr>
                            <th scope='col' className={cell}>
                                {t.columns.place}
                            </th>
                            <th scope='col' className={cell}>
                                {t.columns.mark}
                            </th>
                            <th scope='col' className={cell}>
                                {t.columns.wind}
                            </th>
                            <th scope='col' className={cell}>
                                {t.columns.athlete}
                            </th>
                            <th scope='col' className={cell}>
                                {t.columns.country}
                            </th>
                            <th scope='col' className={cell}>
                                {t.columns.venueDate}
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {toplist.rows.slice(0, 10).map((row, index) => (
                            <tr
                                key={`${row.place}-${index}`}
                                className='border-t border-light-gray'
                            >
                                <td className={`${cell} text-grey`}>
                                    {row.place}
                                </td>
                                <td
                                    className={`${cell} font-bold tabular-nums`}
                                >
                                    {row.mark}
                                </td>
                                <td className={`${cell} tabular-nums`}>
                                    {row.wind ?? '–'}
                                </td>
                                <td className={`${cell} font-semibold`}>
                                    {row.name}
                                </td>
                                <td className={cell}>{row.country}</td>
                                <td className={`${cell} text-grey`}>
                                    {[
                                        row.venue,
                                        row.date && formatDate(row.date),
                                    ]
                                        .filter(Boolean)
                                        .join(', ') || '–'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className='text-sm text-grey'>
                <a
                    href={toplist.sourceUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='underline hover:text-accent-dark'
                >
                    {sourceBefore}
                    <time dateTime={toplist.fetchedAt}>
                        {formatDate(toplist.fetchedAt)}
                    </time>
                    {sourceAfter}
                </a>
            </p>
        </div>
    );
}
