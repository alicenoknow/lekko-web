'use client';

import { FaPlus } from 'react-icons/fa';
import ActionButton from '@/components/buttons/ActionButton';
import NativeSelect from '@/components/forms/NativeSelect';
import { txt } from '@/nls/texts';
import React from 'react';
import { QuestionType } from '@/types/questions';

interface Props {
    selected: QuestionType;
    setSelected: (type: QuestionType) => void;
    onAdd: () => void;
}

const questionOptions: { label: string; value: QuestionType }[] = [
    { label: txt.questions.types.athlete, value: 'athlete' },
    { label: txt.questions.types.athleteRank, value: 'athletes_three' },
    { label: txt.questions.types.country, value: 'country' },
    { label: txt.questions.types.countryRank, value: 'countries_three' },
    { label: txt.questions.types.numericValue, value: 'numeric_value' },
];

function QuestionTypeSelector({ selected, setSelected, onAdd }: Props) {
    return (
        <div className='mx-auto flex max-w-sm flex-col gap-4 sm:flex-row sm:items-center sm:gap-6'>
            <NativeSelect
                aria-label='select question type'
                className='py-3 focus:border-fg md:py-4 md:pl-4 md:text-xl'
                value={selected}
                onChange={(e) => setSelected(e.target.value as QuestionType)}
            >
                {questionOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </NativeSelect>
            <ActionButton
                label={
                    <span className='flex items-center gap-2'>
                        <FaPlus />
                        <span className='text-lg'>{txt.questions.add}</span>
                    </span>
                }
                onClick={onAdd}
            />
        </div>
    );
}

export default React.memo(QuestionTypeSelector);
