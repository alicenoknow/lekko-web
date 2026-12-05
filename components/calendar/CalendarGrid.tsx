import { memo } from 'react';
import { CalendarEvent } from '@/types/calendar';
import { buildMonthGrid, eventsOnDay } from '@/lib/calendar';
import { txt } from '@/nls/texts';
import { CATEGORY_STYLES } from './categoryStyles';

const MAX_CHIPS = 2;

interface Props {
    month: string;
    events: readonly CalendarEvent[];
    today: string;
}

function CalendarGrid({ month, events, today }: Props) {
    const weeks = buildMonthGrid(month);

    return (
        <div
            role='grid'
            aria-label={month}
            className='overflow-hidden rounded-xl border border-primary-dark bg-white'
        >
            <div role='row' className='grid grid-cols-7 bg-accent-light'>
                {txt.calendar.weekdays.map((label, i) => (
                    <div
                        key={label}
                        role='columnheader'
                        aria-label={txt.calendar.weekdaysLong[i]}
                        className='border-r border-b border-primary-dark py-2 text-center text-xs font-semibold tracking-wider uppercase last:border-r-0 md:py-3 md:text-sm'
                    >
                        {label}
                    </div>
                ))}
            </div>
            {weeks.map((week) => (
                <div
                    key={week[0]!.date}
                    role='row'
                    className='grid grid-cols-7 border-b border-primary-dark last:border-b-0'
                >
                    {week.map((day) => {
                        const dayEvents = eventsOnDay(events, day.date);
                        const isToday = day.date === today;
                        return (
                            <div
                                key={day.date}
                                role='gridcell'
                                aria-label={day.date}
                                className={`flex min-h-16 flex-col gap-1 border-r border-primary-dark p-1 text-left last:border-r-0 md:min-h-28 md:p-2 ${day.inMonth ? '' : 'bg-primary-light/60 text-grey'}`}
                            >
                                <span
                                    className={`flex size-6 items-center justify-center rounded-full text-xs md:text-sm ${isToday ? 'bg-accent-dark font-bold text-primary-light' : ''}`}
                                >
                                    {day.day}
                                </span>
                                {/* Mobile: coloured dots */}
                                {dayEvents.length > 0 && (
                                    <div className='flex flex-wrap gap-0.5 md:hidden'>
                                        {dayEvents.map((e) => (
                                            <a
                                                key={e.id}
                                                href={`#event-${e.id}`}
                                                title={e.name}
                                                aria-label={e.name}
                                                className={`size-2 rounded-full ${CATEGORY_STYLES[e.category].split(' ')[0]}`}
                                            />
                                        ))}
                                    </div>
                                )}
                                {/* Desktop: named chips */}
                                <div className='hidden flex-col gap-1 md:flex'>
                                    {dayEvents.slice(0, MAX_CHIPS).map((e) => (
                                        <a
                                            key={e.id}
                                            href={`#event-${e.id}`}
                                            title={e.name}
                                            className={`truncate rounded px-1.5 py-0.5 text-xs font-semibold hover:opacity-80 ${CATEGORY_STYLES[e.category]}`}
                                        >
                                            {e.name}
                                        </a>
                                    ))}
                                    {dayEvents.length > MAX_CHIPS && (
                                        <span className='text-xs text-grey'>
                                            {txt.calendar.more.replace(
                                                '{count}',
                                                String(
                                                    dayEvents.length - MAX_CHIPS
                                                )
                                            )}
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}

export default memo(CalendarGrid);
