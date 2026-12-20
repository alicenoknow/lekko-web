import Link from 'next/link';
import NativeSelect from '@/components/forms/NativeSelect';
import AutoSubmitForm from '@/components/ui/AutoSubmitForm';
import { buttonClass } from '@/components/ui/Button';
import { WorldToplistEvent } from '@/lib/lekko/types';
import type { RankingsState } from '@/lib/worldRankings';
import { txt } from '@/nls/texts';

const t = txt.worldRankings;

const TAB =
    'inline-flex min-h-11 items-center rounded-md px-4 text-fg hover:no-underline sm:px-5';
const ACTIVE_TAB = 'bg-ink text-on-dark hover:text-on-dark';
const FIELD_LABEL =
    'flex flex-col gap-1 text-xs font-bold tracking-[0.5px] text-muted uppercase';

/**
 * Scope tabs, event selector and sex switch. The state is the URL: tabs and
 * the switch are links, the selector is a GET form.
 */
export default function RankingsNav({
    state,
    events,
    hrefFor,
    formAction,
    seasonOnly,
}: {
    state: RankingsState;
    events: readonly WorldToplistEvent[];
    hrefFor: (state: RankingsState) => string;
    formAction: string;
    seasonOnly: boolean;
}) {
    const lists = [
        { list: 'all-time', label: t.tabs.allTime },
        { list: 'season', label: t.tabs.season },
    ] as const;
    const regions = [
        { region: undefined, label: t.tabs.world },
        { region: 'polska', label: t.tabs.poland },
    ] as const;
    const carried = new URL(hrefFor({ ...state, page: 1 }), 'http://local')
        .searchParams;
    carried.delete('konkurencja');

    return (
        <>
            <div className='flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5'>
                <nav
                    aria-label={t.tabs.regionLabel}
                    className='flex flex-wrap rounded-lg bg-ground p-1 text-sm font-bold uppercase sm:text-[15px]'
                >
                    {regions.map(({ region, label }) => (
                        <Link
                            key={label}
                            href={hrefFor({ ...state, region, page: 1 })}
                            aria-current={
                                state.region === region ? 'page' : undefined
                            }
                            className={`${TAB} ${state.region === region ? ACTIVE_TAB : ''}`}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
                {!seasonOnly && (
                    <nav
                        aria-label={t.tabs.label}
                        className='flex flex-wrap rounded-lg bg-ground p-1 text-sm font-bold'
                    >
                        {lists.map(({ list, label }) => (
                            <Link
                                key={list}
                                href={hrefFor({ ...state, list, page: 1 })}
                                aria-current={
                                    state.list === list ? 'page' : undefined
                                }
                                className={`${TAB} ${state.list === list ? ACTIVE_TAB : ''}`}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                )}
            </div>

            <div className='flex flex-wrap items-end gap-3'>
                <AutoSubmitForm
                    action={formAction}
                    scroll={false}
                    className='flex min-w-0 flex-[1_1_200px] items-end gap-2'
                >
                    <label className={`${FIELD_LABEL} min-w-0 flex-1`}>
                        {t.eventLabel}
                        <NativeSelect
                            key={state.event}
                            name='konkurencja'
                            disabled={events.length === 0}
                            defaultValue={state.event}
                            className='font-normal normal-case'
                        >
                            {events.map((event) => (
                                <option key={event.id} value={event.id}>
                                    {event.name}
                                </option>
                            ))}
                        </NativeSelect>
                    </label>
                    {[...carried].map(([name, value]) => (
                        <input
                            key={name}
                            type='hidden'
                            name={name}
                            value={value}
                        />
                    ))}
                    <noscript>
                        <button
                            type='submit'
                            className={buttonClass('primary', 'sm')}
                        >
                            {t.show}
                        </button>
                    </noscript>
                </AutoSubmitForm>
                <div className={FIELD_LABEL}>
                    <span id='rankings-sex'>{t.sexLabel}</span>
                    <nav
                        aria-labelledby='rankings-sex'
                        className='flex items-stretch overflow-hidden rounded-lg border border-line-2 bg-surface text-[15px] normal-case'
                    >
                        {(['F', 'M'] as const).map((sex) => (
                            <Link
                                key={sex}
                                href={hrefFor({ ...state, sex, page: 1 })}
                                aria-current={
                                    state.sex === sex ? 'page' : undefined
                                }
                                className={`flex min-h-11 items-center px-4 hover:no-underline ${
                                    state.sex === sex
                                        ? 'bg-accent text-on-dark hover:text-on-dark'
                                        : 'font-normal text-fg'
                                }`}
                            >
                                {t.sex[sex]}
                            </Link>
                        ))}
                    </nav>
                </div>
            </div>
        </>
    );
}
