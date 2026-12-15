import Link from 'next/link';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { shiftMonth } from '@/lib/calendar';
import { calendarPath } from '@/lib/routes';
import { txt } from '@/nls/texts';

const arrowClass =
    'flex size-10 items-center justify-center rounded-lg bg-white text-primary-dark hover:bg-accent-light';
const todayClass =
    'flex h-10 items-center rounded-lg bg-white px-4 font-semibold uppercase';

interface Props {
    /** Displayed month, YYYY-MM. */
    month: string;
    currentMonth: string;
}

/**
 * Month switcher made of plain links. `nofollow` keeps crawlers out of the
 * endless run of empty months.
 */
export default function CalendarMonthNav({ month, currentMonth }: Props) {
    const href = (key: string) => calendarPath(key, currentMonth);

    return (
        <nav
            aria-label={txt.calendar.monthNav}
            className='flex items-center gap-2'
        >
            <Link
                href={href(shiftMonth(month, -1))}
                scroll={false}
                rel='nofollow'
                aria-label={txt.calendar.prevMonth}
                title={txt.calendar.prevMonth}
                className={arrowClass}
            >
                <FaChevronLeft aria-hidden />
            </Link>
            {month === currentMonth ? (
                <span
                    aria-current='date'
                    className={`${todayClass} opacity-50`}
                >
                    {txt.calendar.today}
                </span>
            ) : (
                <Link
                    href={href(currentMonth)}
                    scroll={false}
                    className={`${todayClass} hover:bg-accent-light`}
                >
                    {txt.calendar.today}
                </Link>
            )}
            <Link
                href={href(shiftMonth(month, 1))}
                scroll={false}
                rel='nofollow'
                aria-label={txt.calendar.nextMonth}
                title={txt.calendar.nextMonth}
                className={arrowClass}
            >
                <FaChevronRight aria-hidden />
            </Link>
        </nav>
    );
}
