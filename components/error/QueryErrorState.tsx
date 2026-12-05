import ActionButton from '@/components/buttons/ActionButton';
import { ErrorMessage } from '@/components/error/ErrorMessage';
import { txt } from '@/nls/texts';

interface QueryErrorStateProps {
    message: string;
    onRetry?: () => void;
}

export function QueryErrorState({ message, onRetry }: QueryErrorStateProps) {
    return (
        <div role='alert' className='flex flex-col items-center gap-2 py-8'>
            <ErrorMessage errorMessage={message} />
            {onRetry && (
                <ActionButton label={txt.errors.tryAgain} onClick={onRetry} />
            )}
        </div>
    );
}
