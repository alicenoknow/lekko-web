'use client';

import { DialogTitle } from '@headlessui/react';
import EditQuestionRenderer from './EditQuestionRenderer';
import { txt } from '@/nls/texts';
import { Question } from '@/types/questions';
import { BaseDialog, DIALOG_PANEL_LG } from '@/components/BaseDialog';

interface Props {
    question: Question;
    isOpen: boolean;
    setOpen: (isOpen: boolean) => void;
    onSubmit: (question: Question) => void;
    onDelete: (questionId: number) => void;
}

export default function QuestionModal({
    question,
    isOpen,
    setOpen,
    onSubmit,
    onDelete,
}: Props) {
    const handleSubmit = (question: Question) => {
        onSubmit(question);
        setOpen(false);
    };

    const handleDelete = (questionId: number) => {
        if (questionId >= 0) onDelete(questionId);
        setOpen(false);
    };

    return (
        <BaseDialog
            isOpen={isOpen}
            onClose={() => setOpen(false)}
            contentClassName='flex min-h-full items-end justify-center p-2 text-center sm:items-center sm:p-4'
            panelClassName={DIALOG_PANEL_LG}
        >
            <div className='bg-ground px-4 pt-5 pb-4 sm:p-6 sm:pb-4'>
                <div className='mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left'>
                    <DialogTitle
                        as='h3'
                        className='text-xl font-bold uppercase'
                    >
                        {question.id < 0
                            ? txt.questions.newTitle
                            : txt.questions.modalTitle}
                    </DialogTitle>
                    <EditQuestionRenderer
                        question={question}
                        onSubmit={handleSubmit}
                        onCancel={() => setOpen(false)}
                        onDelete={handleDelete}
                    />
                </div>
            </div>
        </BaseDialog>
    );
}
