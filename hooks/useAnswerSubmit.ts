import { useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { createAnswer, updateAnswer } from '@/lib/api/answers';
import { Answer, AnswerContent } from '@/types/answers';
import { queryClient } from '@/context/QueryProvider';
import { useErrorStore } from '@/store/error';
import { txt } from '@/nls/texts';
import { useUserStore } from '@/store/user';
import { logger } from '@/lib/logger';
import { getErrorMessage } from '@/lib/api/common';

const errorText = (error: unknown) =>
    getErrorMessage(error, txt.errors.answerUpdate);

// Wait for the refetch so a freshly created answer has its real id before
// the mutation settles — otherwise a quick second save would create a duplicate.
const refreshAnswers = () =>
    queryClient.invalidateQueries({ queryKey: ['answers'] });

export function useAnswerSubmit(
    token: string,
    setIsModified: (isModified: boolean) => void
) {
    const { showErrorDialog } = useErrorStore();
    const user = useUserStore((s) => s.user);

    const { mutate: create, isPending: isCreating } = useMutation({
        mutationFn: ({
            questionId,
            content,
        }: {
            questionId: number;
            content: AnswerContent;
        }) => createAnswer(token, questionId, content, Number(user!.sub)),
        onSuccess: refreshAnswers,
        onError: (error) => {
            logger.error('Cannot create answer.', error);
            showErrorDialog(errorText(error));
        },
    });

    const { mutate: update, isPending: isUpdating } = useMutation({
        mutationFn: ({
            id,
            questionId,
            content,
        }: {
            id: number;
            questionId: number;
            content: AnswerContent;
        }) => updateAnswer(token, id, content, questionId, Number(user!.sub)),
        onSuccess: refreshAnswers,
        onError: (error) => {
            logger.error('Cannot update answer.', error);
            showErrorDialog(errorText(error));
        },
    });

    const onSubmit = useCallback(
        (answer: Answer, onSuccess?: () => void) => {
            if (!answer.content || !answer.question_id) return;

            const options = {
                onSuccess: () => {
                    setIsModified(false);
                    onSuccess?.();
                },
            };

            if (answer.id < 0) {
                create(
                    { questionId: answer.question_id, content: answer.content },
                    options
                );
            } else {
                update(
                    {
                        id: answer.id,
                        questionId: answer.question_id,
                        content: answer.content,
                    },
                    options
                );
            }
        },
        [create, update, setIsModified]
    );

    return {
        onSubmit,
        isLoading: isCreating || isUpdating,
    };
}
