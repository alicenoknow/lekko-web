import { canManageTyper } from '@/lib/admin';
import { useAuthenticatedUser } from '@/hooks/useAuthenticatedUser';
import { Question } from '@/types/questions';

export function useQuestionState(question: Question, isPastDeadline: boolean) {
    const { user } = useAuthenticatedUser();
    // Typer managers (admin, organizer) see and set the correct answers.
    const admin = canManageTyper(user);
    const isResolved = !!question.correct_answer;
    const isLocked = isPastDeadline || isResolved;

    return {
        admin,
        isResolved,
        isLocked,
        // For simple single-answer questions (athlete, country, numeric)
        showCorrectAnswer: admin || isLocked,
        // For ranking questions — only show when correct answer actually exists
        showCorrectAnswers: admin || (isLocked && isResolved),
    };
}
