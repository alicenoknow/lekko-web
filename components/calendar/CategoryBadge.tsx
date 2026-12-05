import { CalendarCategory } from '@/types/calendar';
import { txt } from '@/nls/texts';
import { CATEGORY_STYLES } from './categoryStyles';

export default function CategoryBadge({
    category,
}: {
    category: CalendarCategory;
}) {
    return (
        <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${CATEGORY_STYLES[category]}`}
        >
            {txt.calendar.categories[category]}
        </span>
    );
}
