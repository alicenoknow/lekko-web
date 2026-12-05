'use client';

import { txt } from '@/nls/texts';
import { memo } from 'react';
import Avatar from '../ranking/Avatar';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FaCog } from 'react-icons/fa';
import { isAdmin } from '@/lib/admin';
import { useUserStore } from '@/store/user';
import NavButton, { isActivePath } from './NavButton';

const UserNav = memo(function UserNav() {
    const user = useUserStore((s) => s.user);
    const token = useUserStore((s) => s.token);
    const hydrated = useUserStore((s) => s.hydrated);
    const logout = useUserStore((s) => s.logout);
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = () => {
        logout({ revokeSession: true });
        router.replace('/user/login');
    };

    // Until we know whether a session exists, reserve the space instead of
    // flashing the "log in" button for logged-in users.
    if (!hydrated) {
        return <div aria-hidden className='h-9 w-36' />;
    }

    if (!user || !token) {
        return <NavButton title={txt.user.login} link='/user/login' />;
    }

    return (
        <div className='flex items-center gap-4'>
            {isAdmin(user) && (
                <Link
                    href='/admin'
                    aria-label={txt.admin.title}
                    title={txt.admin.title}
                    aria-current={
                        isActivePath(pathname, '/admin') ? 'page' : undefined
                    }
                    className={`rounded-full p-2 hover:text-grey ${isActivePath(pathname, '/admin') ? 'bg-primary-dark text-accent-light' : ''}`}
                >
                    <FaCog aria-hidden className='size-5' />
                </Link>
            )}
            <Avatar username={user.username} size={36} />
            <button
                onClick={handleLogout}
                className='uppercase hover:text-grey'
            >
                {txt.user.logout}
            </button>
        </div>
    );
});

export default UserNav;
