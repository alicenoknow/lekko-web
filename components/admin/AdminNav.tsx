import SectionTabs from '@/components/navbar/SectionTabs';
import { txt } from '@/nls/texts';

const LINKS = [
    { href: '/admin/news', label: txt.admin.news.title },
    { href: '/admin/calendar', label: txt.admin.calendar.title },
];

export default function AdminNav() {
    return <SectionTabs links={LINKS} caption={txt.admin.title} />;
}
