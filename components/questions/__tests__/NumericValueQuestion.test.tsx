import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import QuestionRenderer from '../QuestionRenderer';
import EditNumericValueQuestion from '../admin/EditNumericValueQuestion';
import QueryProvider from '@/context/QueryProvider';
import { createAnswer, updateAnswer } from '@/lib/api/answers';
import { useUserStore } from '@/store/user';
import { txt } from '@/nls/texts';
import { NumericValueQuestion } from '@/types/questions';
import { Answer } from '@/types/answers';

vi.mock('@/lib/api/answers', () => ({
    createAnswer: vi.fn().mockResolvedValue({}),
    updateAnswer: vi.fn().mockResolvedValue({}),
}));

const question: NumericValueQuestion = {
    id: 42,
    type: 'numeric_value',
    content: 'Jaki będzie wynik zwycięzcy w pchnięciu kulą (m)?',
    points: 3,
};

function renderQuestion(answer?: Answer) {
    render(
        <QueryProvider>
            <QuestionRenderer
                question={question}
                answer={answer}
                isPastDeadline={false}
            />
        </QueryProvider>
    );
    return screen.getByLabelText(txt.forms.yourAnswer);
}

describe('NumericValueQuestion', () => {
    beforeEach(() => {
        vi.mocked(createAnswer).mockClear();
        vi.mocked(updateAnswer).mockClear();
        useUserStore.setState({
            hydrated: true,
            token: 'token',
            user: { id: 1, username: 'kasia', roles: ['user'] } as never,
        });
    });

    it('submits 22.5 when the answer is typed with a comma', async () => {
        const input = renderQuestion();
        await userEvent.type(input, '22,5');
        await userEvent.click(
            screen.getByRole('button', { name: txt.forms.save })
        );

        await waitFor(() =>
            expect(createAnswer).toHaveBeenCalledWith('token', 42, {
                value: 22.5,
            })
        );
    });

    it('still accepts a dot', async () => {
        const input = renderQuestion();
        await userEvent.type(input, '22.5');
        await userEvent.click(
            screen.getByRole('button', { name: txt.forms.save })
        );

        await waitFor(() =>
            expect(createAnswer).toHaveBeenCalledWith('token', 42, {
                value: 22.5,
            })
        );
    });

    it('shows a saved answer with a comma', () => {
        const input = renderQuestion({
            id: 7,
            question_id: 42,
            content: { value: 21.37 },
        } as Answer);
        expect((input as HTMLInputElement).value).toBe('21,37');
    });
});

describe('EditNumericValueQuestion', () => {
    it('shows the correct answer with a comma and accepts a comma', async () => {
        const onAnswerChanged = vi.fn();
        render(
            <EditNumericValueQuestion
                question={{ ...question, correct_answer: { value: 21.37 } }}
                onAnswerChanged={onAnswerChanged}
            />
        );
        const input = screen.getByRole('textbox');
        expect((input as HTMLInputElement).value).toBe('21,37');

        await userEvent.clear(input);
        await userEvent.type(input, '22,5');
        expect(onAnswerChanged).toHaveBeenLastCalledWith({ value: 22.5 });
    });
});
