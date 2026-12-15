'use client';

import { txt } from '@/nls/texts';
import { ReactNode, memo, useMemo } from 'react';
import { FaCheckCircle, FaTimesCircle, FaMinusCircle } from 'react-icons/fa';

interface CorrectAnswerProps {
    children: ReactNode;
    grantedPoints?: number | undefined;
    maxPoints?: number | undefined;
}

const CorrectAnswer = memo(function CorrectAnswer({
    children,
    grantedPoints,
    maxPoints,
}: CorrectAnswerProps) {
    const { backgroundClass, borderClass, iconColor, icon } = useMemo(() => {
        if (maxPoints === undefined) {
            return {
                backgroundClass: 'bg-ok-soft',
                borderClass: 'border-ok-2',
                iconColor: 'text-ok-text',
                icon: <FaCheckCircle />,
            };
        }
        if (grantedPoints !== undefined) {
            if (grantedPoints === maxPoints) {
                return {
                    backgroundClass: 'bg-ok-soft',
                    borderClass: 'border-ok-2',
                    iconColor: 'text-ok-text',
                    icon: <FaCheckCircle />,
                };
            } else if (grantedPoints > 0 && grantedPoints < maxPoints) {
                return {
                    backgroundClass: 'bg-warn',
                    borderClass: 'border-warn-text',
                    iconColor: 'text-warn-text',
                    icon: <FaMinusCircle />,
                };
            } else if (grantedPoints === 0) {
                return {
                    backgroundClass: 'bg-err-soft',
                    borderClass: 'border-err-2',
                    iconColor: 'text-err-2',
                    icon: <FaTimesCircle />,
                };
            }
        }
        return {
            backgroundClass: 'bg-err-soft',
            borderClass: 'border-err-2',
            iconColor: 'text-err-2',
            icon: <FaTimesCircle />,
        };
    }, [grantedPoints, maxPoints]);

    return (
        <section
            className={`rounded-lg border-2 ${borderClass} ${backgroundClass} p-4 md:p-6`}
        >
            <div className='mb-4 flex items-center gap-3'>
                <span className={`text-xl ${iconColor}`}>{icon}</span>
                <div className='text-sm font-bold uppercase text-fg md:text-base'>
                    {txt.forms.correctAnswer}
                </div>
            </div>
            <div className='ml-8'>{children}</div>
        </section>
    );
});

export default CorrectAnswer;
