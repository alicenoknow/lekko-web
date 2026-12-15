import Link from 'next/link';
import { WorldToplistEvent } from '@/lib/lekko/types';
import {
    POLAND_RANKINGS_URL,
    RankingsState,
    rankingsHref,
} from '@/lib/worldRankings';
import { txt } from '@/nls/texts';

const t = txt.worldRankings;

const tabClass = 'rounded-t-lg px-4 py-2 font-semibold uppercase';
const activeTab = 'bg-primary-dark text-primary-light';
const idleTab = 'hover:bg-accent-light';
const pillClass = 'rounded-full border px-3 py-1 text-sm font-semibold';
const activePill = 'border-accent-dark bg-accent-dark text-primary-light';
const idlePill = 'border-light-gray bg-white hover:border-accent-dark';

/** Tabs, K/M toggle and event selector. Plain links: the state is the URL. */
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

    return (
        <div className='flex flex-col gap-4 text-left'>
            <nav
                aria-label={t.tabs.label}
                className='flex flex-wrap gap-1 border-b-2 border-primary-dark'
            >
                {lists.map(({ list, label }) => (
                    <Link
                        key={list}
                        href={rankingsHref({ ...state, list })}
                        aria-current={state.list === list ? 'page' : undefined}
                        className={`${tabClass} ${state.list === list ? activeTab : idleTab}`}
                    >
                        {label}
                    </Link>
                ))}
                <a
                    href={POLAND_RANKINGS_URL}
                    target='_blank'
                    rel='noopener noreferrer'
                    className={`${tabClass} ${idleTab}`}
                >
                    {t.tabs.poland} <span aria-hidden>↗</span>
                </a>
            </nav>

            <nav aria-label={t.sexLabel} className='flex gap-2'>
                {(['F', 'M'] as const).map((sex) => (
                    <Link
                        key={sex}
                        href={rankingsHref({ ...state, sex })}
                        aria-current={state.sex === sex ? 'page' : undefined}
                        aria-label={t.sex[sex]}
                        title={t.sex[sex]}
                        className={`${pillClass} min-w-12 text-center ${state.sex === sex ? activePill : idlePill}`}
                    >
                        {t.sexShort[sex]}
                    </Link>
                ))}
            </nav>

            <nav aria-label={t.eventLabel} className='flex flex-wrap gap-2'>
                {events.map((event) => (
                    <Link
                        key={event.id}
                        href={rankingsHref({ ...state, event: event.id })}
                        aria-current={
                            state.event === event.id ? 'page' : undefined
                        }
                        className={`${pillClass} ${state.event === event.id ? activePill : idlePill}`}
                    >
                        {event.name}
                    </Link>
                ))}
            </nav>
        </div>
    );
}
