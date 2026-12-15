interface EmptyStateProps {
    message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
    return (
        <p className='rounded-xl border border-dashed border-line-2 px-5 py-8 text-center text-muted'>
            {message}
        </p>
    );
}
