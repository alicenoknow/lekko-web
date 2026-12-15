'use client';

import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import ActionIcon from '@/components/buttons/ActionIcon';
import { txt } from '@/nls/texts';

interface QuestionNavigationBarProps {
    currentIndex: number;
    total: number;
    onPrev: () => void;
    onNext: () => void;
    showWarning?: boolean;
}

export function QuestionNavigationBar({
    currentIndex,
    total,
    onPrev,
    onNext,
    showWarning,
}: QuestionNavigationBarProps) {
    return (
        <div className='flex flex-wrap items-center justify-between gap-3'>
            <div className='flex flex-wrap items-center gap-2.5'>
                <span className='text-xs font-bold tracking-[1px] text-muted uppercase'>
                    {txt.typerPage.questionOf
                        .replace('{current}', String(currentIndex + 1))
                        .replace('{total}', String(total))}
                </span>
                {showWarning && (
                    <span className='rounded-md bg-warn px-2 py-[3px] text-xs font-bold text-warn-text uppercase'>
                        {txt.questions.unanswered}
                    </span>
                )}
            </div>
            <div className='flex items-center gap-2'>
                <ActionIcon
                    ariaLabel={txt.typerPage.prevQuestion}
                    label={<FaArrowLeft aria-hidden />}
                    onClick={onPrev}
                    disabled={currentIndex === 0}
                />
                <ActionIcon
                    ariaLabel={txt.typerPage.nextQuestion}
                    label={<FaArrowRight aria-hidden />}
                    onClick={onNext}
                    disabled={currentIndex >= total - 1}
                />
            </div>
        </div>
    );
}
