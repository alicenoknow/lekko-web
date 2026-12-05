import { CalendarCategory } from '@/types/calendar';
import { txt } from '@/nls/texts';

export default function CategoryBadge({
    category,
}: {
    category: CalendarCategory;
}) {
    return (
        <span className='rounded-full bg-accent-light px-2 py-0.5 text-xs font-semibold text-primary-dark uppercase'>
            {txt.calendar.categories[category]}
        </span>
    );
}
