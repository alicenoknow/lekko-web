'use client';

import { txt } from '@/nls/texts';
import { EventDetail } from '@/types/events';
import ActionButton from '../buttons/ActionButton';
import { AdminOnly } from '../auth/AdminOnly';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { FaTrophy, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import UserStats from '../ranking/UserStats';
import { DeadlineDisplay } from './DeadlineDisplay';
import { useIsPast } from '@/hooks/useIsPast';

export default function EventHeader({
    event,
    totalPoints,
    place,
}: {
    event: EventDetail;
    totalPoints?: number | undefined;
    place?: number | null | undefined;
}) {
    const router = useRouter();
    const isPastDeadline = useIsPast(event.deadline);
    const deadline = new Date(event.deadline);
    const [isOpen, setIsOpen] = useState(false);

    const editEvent = useCallback(() => {
        router.replace(`/typer/event/${event.id}/admin`);
    }, [event, router]);

    return (
        <div className='rounded-xl border border-light-gray bg-white shadow-sm'>
            <button
                onClick={() => setIsOpen((o) => !o)}
                className='flex w-full cursor-pointer items-center gap-4 px-6 py-4 md:px-8 md:py-5'
            >
                <div className='flex-shrink-0 rounded-lg p-2 text-primary-dark'>
                    <FaTrophy size={32} />
                </div>
                <span className='flex-1 text-left text-lg font-bold text-primary-dark'>
                    {event.name}
                </span>
                {(totalPoints != null || place != null) && (
                    <UserStats place={place} points={totalPoints} />
                )}
                <span className='shrink-0 text-grey'>
                    {isOpen ? (
                        <FaChevronUp size={20} />
                    ) : (
                        <FaChevronDown size={20} />
                    )}
                </span>
            </button>

            <div
                className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
                <div className='overflow-hidden'>
                    <div className='border-t border-light-gray px-6 pt-4 pb-6 md:px-8 md:pb-8'>
                        <div className='flex flex-col items-start justify-between gap-6 md:flex-row md:items-start'>
                            <div className='flex flex-col gap-3'>
                                {event.description && (
                                    <p className='text-base font-medium text-grey md:text-lg'>
                                        {event.description}
                                    </p>
                                )}
                                <DeadlineDisplay
                                    deadline={deadline}
                                    isPastDeadline={isPastDeadline}
                                    size={18}
                                />
                            </div>
                            <AdminOnly>
                                <ActionButton
                                    label={txt.forms.edit}
                                    onClick={editEvent}
                                />
                            </AdminOnly>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
