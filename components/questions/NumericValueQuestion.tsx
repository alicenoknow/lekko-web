'use client';

import { useId, useState } from 'react';
import { txt } from '@/nls/texts';
import CorrectAnswer from './common/CorrectAnswer';
import { NumericValueQuestion as NumericValueQuestionType } from '@/types/questions';
import { NumericValueAnswer } from '@/types/answers';
import { useQuestionState } from '@/hooks/useQuestionState';
import { useAnswerSync } from '@/hooks/useAnswerSync';
import { formatNumber, formatNumberInput, parseDecimal } from '@/lib/numbers';
import { ErrorMessage } from '@/components/error/ErrorMessage';

interface Props {
    question: NumericValueQuestionType;
    answer: NumericValueAnswer | undefined;
    isPastDeadline: boolean;
    onAnswerChanged: (content: { value: number | null }) => void;
}

export default function NumericValueQuestion({
    question,
    answer,
    isPastDeadline,
    onAnswerChanged,
}: Props) {
    const [numericValue, setNumericValue] = useAnswerSync<number | null>(
        answer?.content?.value ?? null,
        (v) => onAnswerChanged({ value: v })
    );

    const inputId = useId();
    const [text, setText] = useState<string | null>(null);
    const inputValue =
        text ?? (numericValue != null ? formatNumberInput(numericValue) : '');

    const isInvalid = text !== null && parseDecimal(text) === null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const parsed = parseDecimal(e.target.value);
        setText(e.target.value);
        setNumericValue(parsed);
        onAnswerChanged({ value: parsed });
    };

    const { admin, isLocked, showCorrectAnswer } = useQuestionState(
        question,
        isPastDeadline
    );
    const hasAnswer = answer?.content?.value != null;

    return (
        <div className='flex flex-col gap-6'>
            {!admin &&
                (isLocked ? (
                    hasAnswer ? (
                        <div className='flex flex-col gap-2'>
                            <label
                                htmlFor={inputId}
                                className='md:text-md text-sm font-bold text-fg uppercase'
                            >
                                {txt.forms.yourAnswer}
                            </label>
                            <input
                                id={inputId}
                                type='text'
                                className='field-input disabled:bg-chip'
                                value={
                                    numericValue != null
                                        ? formatNumber(numericValue)
                                        : ''
                                }
                                disabled
                            />
                        </div>
                    ) : (
                        <p className='text-sm text-muted-2'>
                            {txt.questions.resolved}
                        </p>
                    )
                ) : (
                    <div className='flex flex-col gap-2'>
                        <label
                            htmlFor={inputId}
                            className='md:text-md text-sm font-bold text-fg uppercase'
                        >
                            {txt.forms.yourAnswer}
                        </label>
                        <input
                            id={inputId}
                            type='text'
                            inputMode='decimal'
                            className='field-input disabled:bg-chip'
                            value={inputValue}
                            onChange={handleChange}
                            aria-invalid={isInvalid}
                        />
                        {isInvalid && (
                            <ErrorMessage
                                errorMessage={txt.questions.invalidNumber}
                            />
                        )}
                    </div>
                ))}
            {showCorrectAnswer && question.correct_answer?.value != null && (
                <CorrectAnswer
                    maxPoints={admin ? undefined : question.points}
                    grantedPoints={admin ? undefined : answer?.points}
                >
                    <p className='text-left text-lg font-bold text-fg'>
                        {formatNumber(question.correct_answer.value)}
                    </p>
                </CorrectAnswer>
            )}
            {admin && !question.correct_answer && (
                <p className='text-sm text-muted-2'>
                    {txt.questions.noCorrectAnswer}
                </p>
            )}
        </div>
    );
}
