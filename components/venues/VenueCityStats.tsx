import { VenueMapCity } from '@/lib/lekko/types';
import { txt } from '@/nls/texts';

const t = txt.venues.stats;
const cell = 'px-3 py-2';
const number = new Intl.NumberFormat('pl-PL');
const percent = new Intl.NumberFormat('pl-PL', {
    signDisplay: 'exceptZero',
    maximumFractionDigits: 2,
});

/** City-level statistics from lekko, with its attribution underneath. */
export default function VenueCityStats({
    city,
    attribution,
}: {
    city: VenueMapCity;
    attribution: string;
}) {
    const seasons = [...city.seasons].sort((a, b) => b.season - a.season);

    return (
        <section className='flex flex-col gap-3 text-left'>
            <h2 className='text-xl font-bold'>{t.title}</h2>
            <p className='text-grey'>{t.lead.replace('{city}', city.city)}</p>
            {seasons.length > 0 && (
                <div className='overflow-x-auto rounded-xl border border-light-gray bg-white shadow-sm'>
                    <table className='w-full text-sm md:text-base'>
                        <thead className='bg-primary-dark text-left text-xs text-primary-light uppercase'>
                            <tr>
                                <th scope='col' className={cell}>
                                    {t.season}
                                </th>
                                <th scope='col' className={cell}>
                                    {t.meetings}
                                </th>
                                <th scope='col' className={cell}>
                                    {t.results}
                                </th>
                                <th scope='col' className={cell}>
                                    {t.top10}
                                </th>
                            </tr>
                        </thead>
                        <tbody className='tabular-nums'>
                            {seasons.map((s) => (
                                <tr
                                    key={s.season}
                                    className='border-t border-light-gray'
                                >
                                    <th
                                        scope='row'
                                        className={`${cell} font-bold`}
                                    >
                                        {s.season}
                                    </th>
                                    <td className={cell}>
                                        {number.format(s.meetings)}
                                    </td>
                                    <td className={cell}>
                                        {number.format(s.results)}
                                    </td>
                                    <td className={cell}>
                                        {number.format(s.top10_level_results)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {city.sprint_effect_pct !== null && (
                <p>
                    {t.sprintEffect}:{' '}
                    <strong className='tabular-nums'>
                        {percent.format(city.sprint_effect_pct)}%
                    </strong>
                </p>
            )}
            {attribution && <p className='text-sm text-grey'>{attribution}</p>}
        </section>
    );
}
