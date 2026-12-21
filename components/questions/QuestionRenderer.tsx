'use client';

import { useCallback, useEffect, useState } from 'react';
import QuestionHeader from './common/QuestionHeader';
import QuestionFooterButtons from './common/QuestionFooterButtons';
import AthleteQuestion from './AthleteQuestion';
import AthleteRankingQuestion from './AthleteRankingQuestion';
import CountryQuestion from './CountryQuestion';
import CountryRankingQuestion from './CountryRankingQuestion';
import NumericValueQuestion from './NumericValueQuestion';

import { Answer, AnswerContent } from '@/types/answers';
import {
    Question,
    QuestionComponentProps,
    QuestionType,
} from '@/types/questions';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import { useAnswerSubmit } from '@/hooks/useAnswerSubmit';

const QUESTION_COMPONENT_MAP = {
    athlete: AthleteQuestion,
    athletes_three: AthleteRankingQuestion,
    country: CountryQuestion,
    countries_three: CountryRankingQuestion,
    numeric_value: NumericValueQuestion,
} as Record<QuestionType, React.ComponentType<QuestionComponentProps>>;

interface Props {
    question: Question;
    answer: Answer | undefined;
    isPastDeadline: boolean;
    onEdit?: () => void;
    onSaveSuccess?: () => void;
}

export default function QuestionRenderer({
    question,
    answer,
    isPastDeadline,
    onEdit,
    onSaveSuccess,
}: Props) {
    const { token } = useAuthenticatedUser();
    const [isModified, setIsModified] = useState(false);
    const [answerPayload, setAnswerPayload] = useState<AnswerContent | null>(
        null
    );
    const { onSubmit, isLoading: isSubmitting } = useAnswerSubmit(
        token,
        setIsModified
    );

    useEffect(() => {
        if (answer?.content) {
            setAnswerPayload(answer.content);
        }
    }, [answer?.content]);

    const isFormInvalid =
        answerPayload !== null &&
        'value' in answerPayload &&
        answerPayload.value === null;

    const handleSubmit = useCallback(() => {
        if (!answerPayload || isFormInvalid) return;
        onSubmit(
            {
                id: answer?.id ?? Date.now() * -1,
                question_id: question.id,
                content: answerPayload,
            },
            onSaveSuccess
        );
    }, [
        answerPayload,
        isFormInvalid,
        onSubmit,
        answer?.id,
        question.id,
        onSaveSuccess,
    ]);

    const handleAnswerChanged = useCallback((content: AnswerContent) => {
        setAnswerPayload(content);
        setIsModified(true);
    }, []);

    const QuestionComponent = QUESTION_COMPONENT_MAP[question.type] ?? null;

    return (
        <div className='w-full rounded-xl border border-line bg-surface text-left'>
            <div className='border-b border-line p-5'>
                <QuestionHeader
                    content={question.content}
                    maxPoints={question.points}
                    points={
                        answer?.points_granted_at ? answer.points : undefined
                    }
                    {...(onEdit !== undefined ? { adminView: true } : {})}
                />
            </div>
            <div>
                <div className='p-5'>
                    {QuestionComponent && (
                        <QuestionComponent
                            question={question}
                            answer={answer}
                            isPastDeadline={isPastDeadline}
                            onAnswerChanged={handleAnswerChanged}
                        />
                    )}
                </div>
                <div className='border-t border-line px-5 py-4'>
                    <QuestionFooterButtons
                        isSubmitting={isSubmitting}
                        isModified={isModified}
                        hasAnswer={!!answer}
                        isFormInvalid={isFormInvalid}
                        isPastDeadline={isPastDeadline}
                        onSubmit={handleSubmit}
                        {...(onEdit !== undefined ? { onEdit } : {})}
                    />
                </div>
            </div>
        </div>
    );
}
