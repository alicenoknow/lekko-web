import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import QuestionRenderer from '../QuestionRenderer';
import EditNumericValueQuestion from '../admin/EditNumericValueQuestion';
import EditQuestionRenderer from '../admin/EditQuestionRenderer';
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

    it('blocks saving and shows an error for text that is not a number', async () => {
        const input = renderQuestion();
        await userEvent.type(input, '22abc');

        expect(screen.getByRole('alert').textContent).toBe(
            txt.questions.invalidNumber
        );
        const save = screen.getByRole('button', { name: txt.forms.save });
        expect((save as HTMLButtonElement).disabled).toBe(true);
        await userEvent.click(save);
        expect(createAnswer).not.toHaveBeenCalled();
    });

    it('blocks saving a cleared answer', async () => {
        const input = renderQuestion({
            id: 7,
            question_id: 42,
            content: { value: 21.37 },
        } as Answer);
        await userEvent.clear(input);

        expect(screen.getByRole('alert').textContent).toBe(
            txt.questions.invalidNumber
        );
        await userEvent.click(
            screen.getByRole('button', { name: txt.forms.save })
        );
        expect(updateAnswer).not.toHaveBeenCalled();
    });

    it('clears the error and saves once the text is a valid number', async () => {
        const input = renderQuestion();
        await userEvent.type(input, '22abc');
        await userEvent.clear(input);
        await userEvent.type(input, '22,5');

        expect(screen.queryByRole('alert')).toBeNull();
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

describe('EditQuestionRenderer with a numeric question', () => {
    function renderEdit() {
        const onSubmit = vi.fn();
        render(
            <EditQuestionRenderer
                question={{ ...question, correct_answer: { value: 21.37 } }}
                onSubmit={onSubmit}
                onCancel={vi.fn()}
                onDelete={vi.fn()}
            />
        );
        return { onSubmit, input: screen.getByDisplayValue('21,37') };
    }

    it('blocks saving and shows an error for text that is not a number', async () => {
        const { onSubmit, input } = renderEdit();
        await userEvent.clear(input);
        await userEvent.type(input, '22abc');

        expect(screen.getByRole('alert').textContent).toBe(
            txt.questions.invalidNumber
        );
        await userEvent.click(
            screen.getByRole('button', { name: txt.questions.confirm })
        );
        expect(onSubmit).not.toHaveBeenCalled();
    });

    it('saves without a correct answer when the field is cleared', async () => {
        const { onSubmit, input } = renderEdit();
        await userEvent.clear(input);

        expect(screen.queryByRole('alert')).toBeNull();
        await userEvent.click(
            screen.getByRole('button', { name: txt.questions.confirm })
        );
        expect(onSubmit).toHaveBeenCalledWith(
            expect.objectContaining({ id: 42, correct_answer: undefined })
        );
    });

    it('clears the error and saves 22.5 for "22,5"', async () => {
        const { onSubmit, input } = renderEdit();
        await userEvent.clear(input);
        await userEvent.type(input, '22abc');
        await userEvent.clear(input);
        await userEvent.type(input, '22,5');

        expect(screen.queryByRole('alert')).toBeNull();
        await userEvent.click(
            screen.getByRole('button', { name: txt.questions.confirm })
        );
        expect(onSubmit).toHaveBeenCalledWith(
            expect.objectContaining({ id: 42, correct_answer: { value: 22.5 } })
        );
    });
});
