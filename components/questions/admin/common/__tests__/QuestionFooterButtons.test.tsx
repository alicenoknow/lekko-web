import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import QuestionFooterButtons from '../QuestionFooterButtons';
import { txt } from '@/nls/texts';

function renderFooter(isNew: boolean) {
    const handlers = {
        onSubmit: vi.fn(),
        onCancel: vi.fn(),
        onDelete: vi.fn(),
    };
    render(
        <QuestionFooterButtons
            isLoading={false}
            disableSubmit={false}
            isNew={isNew}
            {...handlers}
        />
    );
    return handlers;
}

describe('admin QuestionFooterButtons', () => {
    it('cancels editing an existing question without deleting it', () => {
        const { onCancel, onDelete } = renderFooter(false);

        fireEvent.click(screen.getByRole('button', { name: txt.forms.cancel }));

        expect(onCancel).toHaveBeenCalledOnce();
        expect(onDelete).not.toHaveBeenCalled();
        expect(
            screen.getByRole('button', { name: txt.questions.delete })
        ).toBeTruthy();
    });

    it('offers no delete for a question that is not saved yet', () => {
        renderFooter(true);
        expect(
            screen.queryByRole('button', { name: txt.questions.delete })
        ).toBeNull();
        expect(
            screen.getByRole('button', { name: txt.forms.cancel })
        ).toBeTruthy();
    });
});
