/** Decorative running track behind the home hero. */
export default function HeroTrack() {
    return (
        <svg
            aria-hidden
            viewBox='0 0 800 480'
            className='absolute top-[44%] -right-80 w-[780px] -translate-y-1/2 -rotate-[14deg] opacity-25 min-[860px]:-right-[170px] min-[860px]:opacity-100'
        >
            <g fill='none' strokeWidth='24'>
                <rect
                    x='20'
                    y='20'
                    width='760'
                    height='440'
                    rx='220'
                    className='stroke-lime'
                />
                <rect
                    x='56'
                    y='56'
                    width='688'
                    height='368'
                    rx='184'
                    className='stroke-on-dark'
                />
                <rect
                    x='92'
                    y='92'
                    width='616'
                    height='296'
                    rx='148'
                    className='stroke-violet'
                />
                <rect
                    x='128'
                    y='128'
                    width='544'
                    height='224'
                    rx='112'
                    className='stroke-track'
                />
                <rect
                    x='164'
                    y='164'
                    width='472'
                    height='152'
                    rx='76'
                    className='stroke-on-dark/50'
                />
            </g>
            <line
                x1='330'
                y1='300'
                x2='330'
                y2='476'
                strokeWidth='7'
                className='stroke-on-lime'
            />
            <circle cx='236' cy='20' r='9' className='fill-on-lime' />
            <circle cx='268' cy='56' r='9' className='fill-on-lime' />
            <circle cx='222' cy='92' r='9' className='fill-on-lime' />
        </svg>
    );
}
