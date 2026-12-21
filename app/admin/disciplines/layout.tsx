import { RoleOnly } from '@/components/auth/RoleOnly';
import { EmptyState } from '@/components/EmptyState';
import { ADMIN_ROLES } from '@/lib/admin';
import { txt } from '@/nls/texts';

export default function AdminDisciplinesLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <RoleOnly
            roles={ADMIN_ROLES}
            fallback={<EmptyState message={txt.admin.disciplines.noAccess} />}
        >
            {children}
        </RoleOnly>
    );
}
