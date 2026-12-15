'use client';

import { DialogTitle } from '@headlessui/react';
import { FaExclamationTriangle } from 'react-icons/fa';
import ActionButton from '../buttons/ActionButton';
import { BaseDialog } from '@/components/BaseDialog';

interface ConfirmationDialogProps {
    isOpen: boolean;
    title: string;
    description?: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmLabel?: string;
    cancelLabel?: string;
}

export default function ConfirmationDialog({
    isOpen,
    title,
    description,
    onConfirm,
    onCancel,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
}: ConfirmationDialogProps) {
    return (
        <BaseDialog isOpen={isOpen} onClose={onCancel}>
            <div className='bg-ground px-4 pt-5 pb-4 sm:p-6 sm:pb-4'>
                <div className='flex flex-col items-center gap-4'>
                    <FaExclamationTriangle size={40} className='text-err-2' />
                    <DialogTitle
                        as='h3'
                        className='text-center text-lg font-semibold text-fg'
                    >
                        {title}
                    </DialogTitle>
                    {description && (
                        <p className='text-center text-sm text-fg'>
                            {description}
                        </p>
                    )}
                    <div className='mt-4 flex w-full flex-wrap justify-center gap-3'>
                        <ActionButton
                            label={cancelLabel}
                            onClick={onCancel}
                            variant='ghost'
                        />
                        <ActionButton
                            label={confirmLabel}
                            onClick={onConfirm}
                        />
                    </div>
                </div>
            </div>
        </BaseDialog>
    );
}
