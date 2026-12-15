import Badge from '@/components/ui/Badge';
import { NewsCategory } from '@/types/news';
import { NEWS_CATEGORY_TONE, newsCategoryLabel } from '@/lib/newsCategories';

export default function NewsCategoryBadge({
    category,
}: {
    category: NewsCategory;
}) {
    return (
        <Badge tone={NEWS_CATEGORY_TONE[category] ?? 'chip'}>
            {newsCategoryLabel(category) ?? category}
        </Badge>
    );
}
