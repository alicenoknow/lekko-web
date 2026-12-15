'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import ThemeToggle from '@/components/theme/ThemeToggle';
import { canManageContent } from '@/lib/admin';
import { todayIsoDate } from '@/lib/dateUtils';
import { ROUTES } from '@/lib/routes';
import { seasonYear } from '@/lib/season';
import { txt } from '@/nls/texts';
import { useUserStore } from '@/store/user';
import { isActivePath } from './NavButton';

const LINK =
    'block px-2 py-3 text-sm xl:max-2xl:px-1.5 text-fg uppercase hover:text-link hover:no-underline';
const ACTIVE = 'border-b-[3px] border-link font-bold';
const BOXED =
    'block rounded-lg border-2 border-fg px-3 py-2 text-sm font-bold text-fg uppercase hover:bg-fg hover:text-nav hover:no-underline xl:ml-1';

function NavLink({ href, label }: { href: string; label: string }) {
    const pathname = usePathname();
    const active = isActivePath(pathname, href);
    return (
        <li>
            <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`${LINK} ${active ? ACTIVE : ''}`}
            >
                {label}
            </Link>
        </li>
    );
}

/** Login link, or the player's name linking to the account page. */
function AccountLink() {
    const user = useUserStore((s) => s.user);
    const token = useUserStore((s) => s.token);
    const hydrated = useUserStore((s) => s.hydrated);

    // Until the session is known, hold the space instead of flashing "log in".
    if (!hydrated)
        return (
            <li aria-hidden className={`${BOXED} invisible`}>
                {txt.nav.login}
            </li>
        );

    if (!user || !token)
        return (
            <li>
                <Link href={ROUTES.login} className={BOXED}>
                    {txt.nav.login}
                </Link>
            </li>
        );

    return (
        <>
            {canManageContent(user) && (
                <NavLink href='/admin' label={txt.nav.adminShort} />
            )}
            <li>
                <Link
                    href={ROUTES.account}
                    className={`${BOXED} max-w-[9rem] truncate`}
                >
                    <span className='sr-only'>{txt.nav.account}: </span>
                    {user.username}
                </Link>
            </li>
        </>
    );
}

function LogoutButton() {
    const logout = useUserStore((s) => s.logout);
    const router = useRouter();
    return (
        <li>
            <button
                type='button'
                onClick={() => {
                    logout({ revokeSession: true });
                    router.replace(ROUTES.login);
                }}
                className={`${LINK} w-full text-left`}
            >
                {txt.nav.logout}
            </button>
        </li>
    );
}

export default function NavBar() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const inAdmin = isActivePath(pathname, '/admin');

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    return (
        <header className='relative z-40 bg-nav shadow-[0_2px_16px_rgba(0,0,0,0.14)]'>
            <a
                href='#tresc'
                className='sr-only rounded-lg bg-surface px-4 py-3 font-bold text-fg focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50'
            >
                {txt.nav.skip}
            </a>
            <nav
                aria-label={txt.nav.main}
                className='flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-4 py-2 sm:px-6'
            >
                <Link
                    href={ROUTES.home}
                    className='py-2 font-display text-2xl text-fg hover:text-link hover:no-underline'
                >
                    {txt.title}
                </Link>

                <div className='flex items-center gap-2 xl:order-3'>
                    <ThemeToggle />
                    <button
                        type='button'
                        aria-expanded={open}
                        aria-controls='nav-menu'
                        onClick={() => setOpen((value) => !value)}
                        className='flex min-h-11 items-center gap-2 rounded-lg border-2 border-fg px-3 text-[13px] font-bold text-fg uppercase xl:hidden'
                    >
                        <svg
                            aria-hidden
                            viewBox='0 0 20 20'
                            className='size-4 fill-current'
                        >
                            <path d='M0 3h20v3H0zm0 6h20v3H0zm0 6h20v3H0z' />
                        </svg>
                        {txt.nav.menu}
                    </button>
                </div>

                <ul
                    id='nav-menu'
                    className={`${open ? 'flex' : 'hidden'} w-full flex-col gap-0.5 pb-2 xl:flex xl:w-auto xl:flex-row xl:flex-wrap xl:items-center xl:pb-0`}
                >
                    {inAdmin ? (
                        <>
                            <NavLink href={ROUTES.home} label={txt.nav.site} />
                            <NavLink href='/admin' label={txt.nav.admin} />
                            <LogoutButton />
                        </>
                    ) : (
                        <>
                            <NavLink
                                href={ROUTES.news}
                                label={txt.news.title}
                            />
                            <NavLink
                                href={ROUTES.calendar}
                                label={txt.calendar.title}
                            />
                            <NavLink
                                href={ROUTES.broadcasts}
                                label={txt.broadcasts.title}
                            />
                            <NavLink
                                href={ROUTES.season}
                                label={txt.nav.season.replace(
                                    '{year}',
                                    String(seasonYear(todayIsoDate()))
                                )}
                            />
                            <NavLink
                                href={ROUTES.rankings}
                                label={txt.worldRankings.title}
                            />
                            <NavLink
                                href={ROUTES.venues}
                                label={txt.venues.title}
                            />
                            <NavLink href={ROUTES.typer} label={txt.typer} />
                            <NavLink href={ROUTES.fun} label={txt.nav.fun} />
                            <NavLink
                                href={ROUTES.other}
                                label={txt.nav.other}
                            />
                            <AccountLink />
                        </>
                    )}
                </ul>
            </nav>
        </header>
    );
}
