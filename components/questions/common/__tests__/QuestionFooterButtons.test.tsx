import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import QuestionFooterButtons from '../QuestionFooterButtons';
import { txt } from '@/nls/texts';
import { useUserStore } from '@/store/user';

function renderFooter(props: { isModified: boolean; hasAnswer: boolean }) {
    render(
        <QuestionFooterButtons
            isSubmitting={false}
            isPastDeadline={false}
            onSubmit={() => {}}
            {...props}
        />
    );
    return screen.getByRole('button');
}

describe('QuestionFooterButtons', () => {
    beforeEach(() => {
        useUserStore.setState({
            hydrated: true,
            user: { id: 1, username: 'kasia', roles: ['user'] } as never,
        });
    });

    it('does not claim an answer is saved before one exists', () => {
        const button = renderFooter({ isModified: false, hasAnswer: false });
        expect(button.textContent).toBe(txt.forms.save);
        expect(button.hasAttribute('disabled')).toBe(true);
    });

    it('shows saved for an unchanged stored answer', () => {
        const button = renderFooter({ isModified: false, hasAnswer: true });
        expect(button.textContent).toBe(txt.forms.saved);
    });

    it('enables saving after a change', () => {
        const button = renderFooter({ isModified: true, hasAnswer: true });
        expect(button.textContent).toBe(txt.forms.save);
        expect(button.hasAttribute('disabled')).toBe(false);
    });
});
