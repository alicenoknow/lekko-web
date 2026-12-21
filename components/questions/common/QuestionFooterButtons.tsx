import { txt } from '@/nls/texts';
import { RoleOnly } from '@/components/auth/RoleOnly';
import { TYPER_ROLES } from '@/lib/admin';
import ActionButton from '../../buttons/ActionButton';

interface Props {
    isSubmitting: boolean;
    isModified: boolean;
    hasAnswer: boolean;
    isFormInvalid?: boolean;
    isPastDeadline: boolean;
    onSubmit: () => void;
    onEdit?: () => void;
}

export default function QuestionFooterButtons({
    isSubmitting,
    isModified,
    hasAnswer,
    isFormInvalid = false,
    isPastDeadline,
    onSubmit,
    onEdit,
}: Props) {
    return (
        <div className='flex flex-col items-center gap-3 md:flex-row md:justify-center md:gap-4'>
            {!isPastDeadline && (
                <RoleOnly
                    roles={TYPER_ROLES}
                    fallback={
                        <ActionButton
                            loading={isSubmitting}
                            label={
                                isModified || !hasAnswer
                                    ? txt.forms.save
                                    : txt.forms.saved
                            }
                            onClick={onSubmit}
                            disabled={!isModified || isFormInvalid}
                        />
                    }
                >
                    {null}
                </RoleOnly>
            )}
            <RoleOnly roles={TYPER_ROLES}>
                {onEdit && (
                    <ActionButton
                        label={txt.forms.edit}
                        onClick={onEdit}
                        className='w-auto px-16 py-4 text-xl md:px-20 md:text-2xl'
                    />
                )}
            </RoleOnly>
        </div>
    );
}
