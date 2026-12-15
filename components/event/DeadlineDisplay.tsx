import { txt } from '@/nls/texts';

interface DeadlineDisplayProps {
    deadline: Date;
    isPastDeadline: boolean;
    className?: string;
}

export function formatDeadline(deadline: Date): string {
    return `${deadline.toLocaleDateString('pl-PL')}, ${deadline.toLocaleTimeString(
        'pl-PL',
        { hour: '2-digit', minute: '2-digit' }
    )}`;
}

export function DeadlineDisplay({
    deadline,
    isPastDeadline,
    className = '',
}: DeadlineDisplayProps) {
    return (
        <span className={`text-[13px] text-muted-2 ${className}`}>
            {(isPastDeadline
                ? txt.typerPage.closedAt
                : txt.typerPage.closes
            ).replace('{date}', '')}
            <time dateTime={deadline.toISOString()}>
                {formatDeadline(deadline)}
            </time>
        </span>
    );
}
