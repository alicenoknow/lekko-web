import Link from 'next/link';
import AutoSubmitForm from '@/components/ui/AutoSubmitForm';
import { buttonClass } from '@/components/ui/Button';
import { WorldToplistEvent } from '@/lib/lekko/types';
import {
    DEFAULT_RANKINGS_STATE,
    POLAND_RANKINGS_URL,
    RANKINGS_PATH,
    RankingsState,
    rankingsHref,
} from '@/lib/worldRankings';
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
}: {
    state: RankingsState;
    events: readonly WorldToplistEvent[];
}) {
    const lists = [
        { list: 'all-time', label: t.tabs.allTime },
        { list: 'season', label: t.tabs.season },
    ] as const;
    // Only non-default values travel, so addresses stay short.
    const carried = new URL(
        rankingsHref({ ...state, event: DEFAULT_RANKINGS_STATE.event }),
        'http://local'
    ).searchParams;

    return (
        <>
            <div className='flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5'>
                <nav
                    aria-label={t.tabs.label}
                    className='flex flex-wrap rounded-lg bg-ground p-1 text-sm font-bold uppercase sm:text-[15px]'
                >
                    {lists.map(({ list, label }) => (
                        <Link
                            key={list}
                            href={rankingsHref({ ...state, list })}
                            aria-current={
                                state.list === list ? 'page' : undefined
                            }
                            className={`${TAB} ${state.list === list ? ACTIVE_TAB : ''}`}
                        >
                            {label}
                        </Link>
                    ))}
                    <a
                        href={POLAND_RANKINGS_URL}
                        target='_blank'
                        rel='noopener noreferrer'
                        className={TAB}
                    >
                        {t.tabs.poland}&nbsp;<span aria-hidden>↗</span>
                    </a>
                </nav>
                <a
                    href={POLAND_RANKINGS_URL}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='inline-flex min-h-11 items-center text-[13px] font-bold uppercase'
                >
                    {t.fullStats}&nbsp;<span aria-hidden>↗</span>
                </a>
            </div>

            <div className='flex flex-wrap items-end gap-3'>
                <AutoSubmitForm
                    action={RANKINGS_PATH}
                    method='get'
                    className='flex flex-[1_1_200px] items-end gap-2'
                >
                    <label className={`${FIELD_LABEL} flex-1`}>
                        {t.eventLabel}
                        <select
                            name='konkurencja'
                            defaultValue={state.event}
                            className='field-input font-normal normal-case'
                        >
                            {events.map((event) => (
                                <option key={event.id} value={event.id}>
                                    {event.name}
                                </option>
                            ))}
                        </select>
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
                        className='flex min-h-11 items-stretch overflow-hidden rounded-lg border border-line-2 bg-surface text-[15px] normal-case'
                    >
                        {(['F', 'M'] as const).map((sex) => (
                            <Link
                                key={sex}
                                href={rankingsHref({ ...state, sex })}
                                aria-current={
                                    state.sex === sex ? 'page' : undefined
                                }
                                className={`flex items-center px-4 hover:no-underline ${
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
