import { LuChevronDown } from 'react-icons/lu';

const ROTATION = {
    down: '',
    left: 'rotate-90',
    right: '-rotate-90',
};

export default function Chevron({
    direction = 'down',
    className = '',
}: {
    direction?: keyof typeof ROTATION;
    className?: string;
}) {
    return (
        <LuChevronDown
            aria-hidden
            className={`size-5 shrink-0 motion-safe:transition-transform ${ROTATION[direction]} ${className}`}
        />
    );
}
