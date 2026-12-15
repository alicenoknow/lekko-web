'use client';

import { useState, memo, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import MenuLogo from './MenuLogo';
import { txt } from '@/nls/texts';
import { ROUTES } from '@/lib/routes';
import NavButton from './NavButton';
import UserNav from './UserNav';

export function NavBarMenu() {
    const [isOpen, setIsOpen] = useState(false);
    const buttonRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const pathname = usePathname();

    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!isOpen) return;
        function handleClickOutside(event: MouseEvent | TouchEvent) {
            const target = event.target as Node;
            if (
                !buttonRef.current?.contains(target) &&
                !dropdownRef.current?.contains(target)
            ) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <>
            <div ref={buttonRef} className='z-[4] ml-auto block pr-4 lg:hidden'>
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className='z-[4] flex items-center rounded border-2 border-primary-dark px-2 py-2 text-primary-dark hover:border-grey hover:text-grey'
                >
                    <MenuLogo />
                </button>
            </div>
            <div
                ref={dropdownRef}
                className={`${isOpen ? 'block' : 'hidden'} absolute top-full right-0 left-0 z-[5] border-b bg-accent-light lg:relative lg:top-auto lg:flex lg:w-auto lg:flex-grow lg:items-center lg:border-b-0 lg:bg-transparent`}
            >
                <div className='ml-auto flex flex-col items-center gap-10 pb-6 text-lg font-semibold text-primary-dark uppercase lg:flex-row lg:items-center lg:gap-6 lg:pb-0'>
                    <NavButton title={txt.news.title} link={ROUTES.news} />
                    <NavButton
                        title={txt.calendar.title}
                        link={ROUTES.calendar}
                    />
                    <NavButton
                        title={txt.broadcasts.title}
                        link={ROUTES.broadcasts}
                    />
                    <NavButton
                        title={txt.worldRankings.title}
                        link={ROUTES.rankings}
                    />
                    <NavButton title={txt.venues.title} link={ROUTES.venues} />
                    <NavButton title={txt.typer} link='/typer' />
                    <NavButton
                        title={txt.nav.stats}
                        link='https://lekko.space'
                        external
                    />
                    <UserNav />
                </div>
            </div>
        </>
    );
}

export default memo(NavBarMenu);
