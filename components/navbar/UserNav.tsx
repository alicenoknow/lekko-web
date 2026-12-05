'use client';

import { txt } from '@/nls/texts';
import { memo } from 'react';
import Avatar from '../ranking/Avatar';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FaCog } from 'react-icons/fa';
import { isAdmin } from '@/lib/admin';
import { useUserStore } from '@/store/user';
import { PrivateContent } from '../auth/PrivateContent';
import NavButton, { isActivePath } from './NavButton';

const UserNav = memo(function UserNav() {
    const { user, logout } = useUserStore();
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = () => {
        logout();
        router.replace('/user/login');
    };

    if (!user) return null;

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

export default function WrappedUserNav() {
    return (
        <PrivateContent
            fallback={<NavButton title={txt.user.login} link='/user/login' />}
        >
            <UserNav />
        </PrivateContent>
    );
}
