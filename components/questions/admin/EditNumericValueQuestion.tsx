'use client';

import { useState, useEffect } from 'react';
import CorrectAnswer from '../common/CorrectAnswer';
import { NumericValueQuestion } from '@/types/questions';
import { formatNumberInput, parseDecimal } from '@/lib/numbers';

interface Props {
    question: NumericValueQuestion;
    onAnswerChanged: (content: { value: number | null }) => void;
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

    useEffect(() => {
        const parsed = parseDecimal(inputValue);
        if (parsed !== null) {
            onAnswerChanged({ value: parsed });
        }
    }, [inputValue, onAnswerChanged]);

    return (
        <CorrectAnswer>
            <input
                type='text'
                inputMode='decimal'
                className='field-input md:p-4 md:text-lg'
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
            />
        </CorrectAnswer>
    );
}
