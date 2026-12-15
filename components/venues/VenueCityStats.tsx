import { VenueMapCity } from '@/lib/lekko/types';
import { txt } from '@/nls/texts';

const t = txt.venues.stats;
const number = new Intl.NumberFormat('pl-PL');
const percent = new Intl.NumberFormat('pl-PL', {
    signDisplay: 'exceptZero',
    maximumFractionDigits: 2,
});

function Stat({ value, label }: { value: string; label: string }) {
    return (
        <div className='min-w-[120px] rounded-lg bg-on-dark/10 px-4 py-3'>
            <dd className='text-[22px] font-bold text-lime tabular-nums'>
                {value}
            </dd>
            <dt className='text-xs text-on-dark-muted uppercase'>{label}</dt>
        </div>
    );
}

/**
 * City-level statistics from lekko: a dark summary panel and, with
 * `detailed`, the season-by-season table with the attribution underneath.
 */
export default function VenueCityStats({
    city,
    attribution,
    detailed = false,
}: {
    city: VenueMapCity;
    attribution: string;
    detailed?: boolean;
}) {
    const seasons = [...city.seasons].sort((a, b) => b.season - a.season);
    const sum = (pick: (s: (typeof seasons)[number]) => number) =>
        seasons.reduce((total, season) => total + pick(season), 0);

    return (
        <section className='flex flex-col gap-4'>
            <div className='on-dark flex flex-wrap items-center gap-5 rounded-xl p-6'>
                <div className='flex min-w-0 flex-[999_1_300px] flex-col gap-1.5'>
                    <p className='text-xs tracking-[1px] text-lime uppercase'>
                        {t.label}
                    </p>
                    <h2 className='text-xl'>{t.title}</h2>
                    <p className='text-sm leading-normal text-on-dark-muted'>
                        {t.lead.replace('{city}', city.city)}
                    </p>
                </div>
                <dl className='flex flex-wrap gap-3'>
                    {city.sprint_effect_pct !== null && (
                        <Stat
                            value={`${percent.format(city.sprint_effect_pct)}%`}
                            label={t.sprintEffectShort}
                        />
                    )}
                    {seasons.length > 0 && (
                        <>
                            <Stat
                                value={number.format(sum((s) => s.meetings))}
                                label={t.meetingsTotal}
                            />
                            <Stat
                                value={number.format(sum((s) => s.results))}
                                label={t.resultsTotal}
                            />
                        </>
                    )}
                </dl>
            </div>
            {detailed && seasons.length > 0 && (
                <>
                    <h3 className='text-lg uppercase'>{t.seasonsTitle}</h3>
                    <div className='table-scroll' tabIndex={0}>
                        <table className='data-table tabular-nums'>
                            <thead>
                                <tr>
                                    <th scope='col'>{t.season}</th>
                                    <th scope='col'>{t.meetings}</th>
                                    <th scope='col'>{t.results}</th>
                                    <th scope='col'>{t.top10}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {seasons.map((s) => (
                                    <tr key={s.season}>
                                        <th scope='row' className='!font-bold'>
                                            {s.season}
                                        </th>
                                        <td>{number.format(s.meetings)}</td>
                                        <td>{number.format(s.results)}</td>
                                        <td>
                                            {number.format(
                                                s.top10_level_results
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
            {attribution && (
                <p className='text-[13px] text-muted'>{attribution}</p>
            )}
        </section>
    );
}
