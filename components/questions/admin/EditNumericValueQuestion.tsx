'use client';

import { useState, useEffect } from 'react';
import CorrectAnswer from '../common/CorrectAnswer';
import { NumericValueQuestion } from '@/types/questions';
import { formatNumberInput, parseDecimal } from '@/lib/numbers';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import { txt } from '@/nls/texts';

interface Props {
    question: NumericValueQuestion;
    onAnswerChanged: (content: { value: number | null } | undefined) => void;
}

export default function EditNumericValueQuestion({
    question,
    onAnswerChanged,
}: Props) {
    const [inputValue, setInputValue] = useState<string>(
        question.correct_answer?.value != null
            ? formatNumberInput(question.correct_answer.value)
            : ''
    );
    const [isTouched, setIsTouched] = useState(false);
    const parsed = parseDecimal(inputValue);
    const isCleared = isTouched && !inputValue.trim();
    const isInvalid = isTouched && !isCleared && parsed === null;

    useEffect(() => {
        if (isCleared) {
            onAnswerChanged(undefined);
        } else if (parsed !== null || isInvalid) {
            onAnswerChanged({ value: parsed });
        }
    }, [parsed, isCleared, isInvalid, onAnswerChanged]);

    return (
        <CorrectAnswer>
            <input
                type='text'
                inputMode='decimal'
                className='field-input md:p-4 md:text-lg'
                value={inputValue}
                onChange={(e) => {
                    setInputValue(e.target.value);
                    setIsTouched(true);
                }}
                aria-invalid={isInvalid}
            />
            {isInvalid && (
                <ErrorMessage errorMessage={txt.questions.invalidNumber} />
            )}
        </CorrectAnswer>
    );
}
