interface Props {
    src: string | null;
    alt: string;
    /** Tailwind aspect class. */
    aspect?: string;
    className?: string;
    priority?: boolean;
}

/**
 * Picture frame with a fixed aspect ratio. Without a picture it stays as a
 * quiet tinted block, so the layout does not jump.
 */
export default function PictureSlot({
    src,
    alt,
    aspect = 'aspect-video',
    className = '',
    priority,
}: Props) {
    return (
        <div
            className={`w-full overflow-hidden rounded-xl bg-slot ${aspect} ${className}`}
        >
            {src && (
                <img
                    src={src}
                    alt={alt}
                    loading={priority ? 'eager' : 'lazy'}
                    className='h-full w-full object-cover'
                />
            )}
        </div>
    );
}
