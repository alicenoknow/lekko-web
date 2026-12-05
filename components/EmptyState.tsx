interface EmptyStateProps {
    message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
    return <p className='py-8 text-center text-grey'>{message}</p>;
}
