'use client';

import SectionTabs from '@/components/navbar/SectionTabs';
import { isAdmin } from '@/lib/admin';
import { useUserStore } from '@/store/user';
import { txt } from '@/nls/texts';

const LINKS = [
    { href: '/admin/news', label: txt.admin.news.title },
    { href: '/admin/calendar', label: txt.admin.calendar.title },
    { href: '/admin/broadcasts', label: txt.admin.broadcasts.title },
    { href: '/admin/venues', label: txt.admin.venues.title },
];

const ADMIN_LINKS = [
    ...LINKS,
    { href: '/admin/disciplines', label: txt.admin.disciplines.title },
    { href: '/admin/athletes', label: txt.admin.athletes.title },
];

export default function AdminNav() {
    const admin = useUserStore(({ user }) => isAdmin(user));
    return (
        <SectionTabs
            label={txt.admin.tabsLabel}
            links={admin ? ADMIN_LINKS : LINKS}
            caption={txt.admin.title}
        />
    );
}
