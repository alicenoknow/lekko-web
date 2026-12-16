import Image from 'next/image';

/** Decorative photograph behind the home hero. */
export default function HeroTrack() {
    return (
        <div aria-hidden className='pointer-events-none absolute inset-0'>
            <Image
                src='/hero-running-track.webp'
                alt=''
                fill
                sizes='100vw'
                loading='eager'
                fetchPriority='high'
                className='object-cover object-[70%_center] lg:object-center'
            />
            <div className='absolute inset-0 bg-black/65 lg:bg-transparent lg:bg-linear-to-r lg:from-black/80 lg:via-black/60 lg:via-60% lg:to-black/10' />
        </div>
    );
}
