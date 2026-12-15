import SectionTabs from '@/components/navbar/SectionTabs';
import { txt } from '@/nls/texts';

const LINKS = [
    { href: '/admin/news', label: txt.admin.news.title },
    { href: '/admin/calendar', label: txt.admin.calendar.title },
    { href: '/admin/broadcasts', label: txt.admin.broadcasts.title },
    { href: '/admin/venues', label: txt.admin.venues.title },
];

export default function AdminNav() {
    return (
        <SectionTabs
            label={txt.admin.tabsLabel}
            links={LINKS}
            caption={txt.admin.title}
        />
    );
}
