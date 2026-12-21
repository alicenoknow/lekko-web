import ActionButton from '@/components/buttons/ActionButton';
import { txt } from '@/nls/texts';

interface Props {
    isLoading: boolean;
    disableSubmit: boolean;
    isNew?: boolean;
    onSubmit: () => void;
    onCancel: () => void;
    onDelete: () => void;
}

export default function QuestionFooterButtons({
    isLoading,
    disableSubmit,
    isNew = false,
    onSubmit,
    onCancel,
    onDelete,
}: Props) {
    return (
        <div className='flex flex-wrap justify-between gap-4 py-4'>
            <div className='flex flex-wrap gap-4'>
                <ActionButton
                    disabled={disableSubmit}
                    loading={isLoading}
                    label={txt.questions.confirm}
                    onClick={onSubmit}
                />
                <ActionButton
                    label={txt.forms.cancel}
                    onClick={onCancel}
                    variant='ghost'
                />
            </div>
            {!isNew && (
                <ActionButton
                    loading={isLoading}
                    label={txt.questions.delete}
                    onClick={onDelete}
                    className='bg-err-2 hover:bg-err-2/70'
                />
            )}
        </div>
    );
}
