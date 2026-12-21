'use client';

import {
    CloseButton,
    Popover,
    PopoverButton,
    PopoverPanel,
} from '@headlessui/react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import Chevron from '@/components/ui/Chevron';
import ThemeToggle from '@/components/theme/ThemeToggle';
import { canManageContent, hasAnyRole, PLAYER_ROLES } from '@/lib/admin';
import { todayIsoDate } from '@/lib/dateUtils';
import { ROUTES } from '@/lib/routes';
import { seasonYear } from '@/lib/season';
import { txt } from '@/nls/texts';
import { useUserStore } from '@/store/user';
import { isActivePath } from './NavButton';

const LINK =
    'px-2 py-3 text-sm text-fg uppercase hover:text-link hover:no-underline';
const ACTIVE =
    'font-bold underline decoration-link decoration-2 underline-offset-4';
const BOXED =
    'block min-h-11 content-center rounded-full border border-fg px-2 text-[13px] font-bold text-fg uppercase hover:bg-fg hover:text-nav hover:no-underline sm:px-3 sm:text-sm';

function NavLink({ href, label }: { href: string; label: string }) {
    const pathname = usePathname();
    const active = isActivePath(pathname, href);
    return (
        <li>
            <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`block ${LINK}`}
            >
                <span className={active ? ACTIVE : undefined}>{label}</span>
            </Link>
        </li>
    );
}

const OTHER_LINKS = [
    { href: ROUTES.venues, label: txt.venues.title },
    { href: ROUTES.typer, label: txt.typer },
    { href: ROUTES.fun, label: txt.nav.fun },
];

function OtherLinks({
    pathname,
    onNavigate,
}: {
    pathname: string | null;
    onNavigate: () => void;
}) {
    // Signed-out visitors keep the typer link: it leads to the login page.
    const hideTyper = useUserStore(
        ({ user, token }) =>
            !!user && !!token && !hasAnyRole(user, PLAYER_ROLES)
    );
    const links = hideTyper
        ? OTHER_LINKS.filter(({ href }) => href !== ROUTES.typer)
        : OTHER_LINKS;
    const active = links.some(({ href }) => isActivePath(pathname, href));

    return (
        <li>
            <Popover className='relative'>
                <PopoverButton
                    className={`group flex min-h-11 items-center gap-2 ${LINK}`}
                >
                    <span className={active ? ACTIVE : undefined}>
                        {txt.nav.other}
                    </span>
                    <Chevron className='group-aria-expanded:rotate-180' />
                </PopoverButton>
                <PopoverPanel className='ml-2 border-l border-line pl-2 xl:absolute xl:top-full xl:left-0 xl:z-10 xl:mt-1 xl:ml-0 xl:min-w-40 xl:rounded-lg xl:border xl:bg-nav xl:p-1 xl:shadow-lg'>
                    <ul>
                        {links.map(({ href, label }) => (
                            <li key={href}>
                                <CloseButton
                                    as={Link}
                                    href={href}
                                    onNavigate={onNavigate}
                                    aria-current={
                                        isActivePath(pathname, href)
                                            ? 'page'
                                            : undefined
                                    }
                                    className={`block rounded-md aria-[current=page]:font-bold ${LINK}`}
                                >
                                    {label}
                                </CloseButton>
                            </li>
                        ))}
                    </ul>
                </PopoverPanel>
            </Popover>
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
            <span aria-hidden className={`${BOXED} invisible`}>
                {txt.nav.login}
            </span>
        );

    if (!user || !token)
        return (
            <Link href={ROUTES.login} className={BOXED}>
                {txt.nav.login}
            </Link>
        );

    return (
        <Link
            href={ROUTES.account}
            className={`${BOXED} max-w-20 truncate sm:max-w-36`}
        >
            <span className='sr-only'>{txt.nav.account}: </span>
            {user.username}
        </Link>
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
    const canOpenAdmin = useUserStore(
        ({ hydrated, user, token }) =>
            hydrated && !!user && !!token && canManageContent(user)
    );

    const navRef = useRef<HTMLElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: PointerEvent) => {
            if (!navRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setOpen(false);
            menuButtonRef.current?.focus();
        };
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    return (
        <header className='relative z-40 bg-nav shadow-nav'>
            <a
                href='#tresc'
                className='sr-only rounded-lg bg-surface px-4 py-3 font-bold text-fg focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50'
            >
                {txt.nav.skip}
            </a>
            <nav
                ref={navRef}
                aria-label={txt.nav.main}
                className='grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-1 px-4 py-2 sm:px-6 xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]'
            >
                <Link
                    href={ROUTES.home}
                    className='col-start-1 row-start-1 justify-self-start py-2 font-display text-xl text-fg hover:text-link hover:no-underline sm:text-2xl'
                >
                    {txt.title}
                </Link>

                <button
                    ref={menuButtonRef}
                    type='button'
                    aria-expanded={open}
                    aria-controls='nav-menu'
                    onClick={() => setOpen((value) => !value)}
                    className='col-start-2 row-start-1 flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg border-2 border-fg px-2 text-[13px] font-bold text-fg uppercase sm:px-3 xl:hidden'
                >
                    <svg
                        aria-hidden
                        viewBox='0 0 20 20'
                        className='size-4 fill-current'
                    >
                        <path d='M0 3h20v3H0zm0 6h20v3H0zm0 6h20v3H0z' />
                    </svg>
                    <span className='sr-only sm:not-sr-only'>
                        {txt.nav.menu}
                    </span>
                </button>

                <ul
                    id='nav-menu'
                    onClick={(e) => {
                        if ((e.target as Element).closest('a')) setOpen(false);
                    }}
                    className={`${open ? 'flex' : 'hidden'} col-span-3 col-start-1 row-start-2 min-w-0 flex-col gap-0.5 pb-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:flex xl:flex-row xl:items-center xl:pb-0`}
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
                            <OtherLinks
                                pathname={pathname}
                                onNavigate={() => setOpen(false)}
                            />
                            {canOpenAdmin && (
                                <NavLink
                                    href='/admin'
                                    label={txt.nav.adminShort}
                                />
                            )}
                        </>
                    )}
                    <li className='mt-2 sm:hidden'>
                        <ThemeToggle />
                    </li>
                </ul>

                <div className='col-start-3 row-start-1 flex items-center gap-2 justify-self-end'>
                    <div className='hidden sm:block'>
                        <ThemeToggle />
                    </div>
                    {!inAdmin && <AccountLink />}
                </div>
            </nav>
        </header>
    );
}
